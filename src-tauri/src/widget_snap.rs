//! Align independent desktop widget windows during the OS move loop.
#[derive(Clone, Copy, Default, Debug, PartialEq, Eq)]
#[repr(C)]
struct Rect {
    left: i32,
    top: i32,
    right: i32,
    bottom: i32,
}

fn gap(a: (i32, i32), b: (i32, i32)) -> i32 {
    (a.0 - b.1).max(b.0 - a.1).max(0)
}

fn adjust(
    axis: (i32, i32),
    peer: (i32, i32),
    distance: i32,
    tolerance: i32,
    best: &mut Option<(i32, i32)>,
) {
    let middle = |(start, end): (i32, i32)| start + (end - start) / 2;
    let offsets = [
        peer.0 - axis.0,
        peer.1 - axis.1,
        middle(peer) - middle(axis),
        peer.0 - axis.1,
        peer.1 - axis.0,
    ];
    // Distant widgets can share a row or column. Only join opposite edges
    // when the widgets are near one another on the perpendicular axis.
    let count = if distance <= tolerance * 12 { 5 } else { 3 };
    for &delta in &offsets[..count] {
        if delta.abs() <= tolerance
            && best.map_or(true, |(old, far)| {
                (delta.abs(), distance) < (old.abs(), far)
            })
        {
            *best = Some((delta, distance));
        }
    }
}

fn aligned(mut rect: Rect, peers: impl Iterator<Item = Rect>, dpi: u32) -> Rect {
    let dpi = if dpi == 0 { 96 } else { dpi as i32 };
    let tolerance = (8 * dpi + 48) / 96;
    let (x, y) = ((rect.left, rect.right), (rect.top, rect.bottom));
    let (mut dx, mut dy) = (None, None);
    for peer in peers {
        let (px, py) = ((peer.left, peer.right), (peer.top, peer.bottom));
        let (horizontal, vertical) = (gap(x, px), gap(y, py));
        adjust(x, px, vertical, tolerance, &mut dx);
        adjust(y, py, horizontal, tolerance, &mut dy);
    }
    let dx = dx.map_or(0, |v| v.0);
    let dy = dy.map_or(0, |v| v.0);
    rect.left += dx;
    rect.right += dx;
    rect.top += dy;
    rect.bottom += dy;
    rect
}

#[cfg(target_os = "windows")]
mod native {
    use super::{aligned, Rect};
    use crate::win32::{DefSubclassProc, IsIconic, RemoveWindowSubclass, SetWindowSubclass, HWND};
    use std::cell::RefCell;

    #[link(name = "user32")]
    extern "system" {
        fn GetWindowRect(hwnd: HWND, rect: *mut Rect) -> i32;
        fn MonitorFromRect(rect: *const Rect, flags: u32) -> isize;
        fn GetDpiForWindow(hwnd: HWND) -> u32;
        fn IsWindowVisible(hwnd: HWND) -> i32;
        fn GetKeyState(key: i32) -> i16;
    }

    const SNAP_ID: usize = 0x43534E50;
    const WM_MOVING: u32 = 0x0216;
    const WM_NCDESTROY: u32 = 0x0082;
    thread_local! { static PEERS: RefCell<Vec<isize>> = const { RefCell::new(Vec::new()) }; }

    pub(super) unsafe fn attach(hwnd: isize) {
        if SetWindowSubclass(hwnd as HWND, moving, SNAP_ID, 0) != 0 {
            PEERS.with(|peers| {
                let mut peers = peers.borrow_mut();
                if !peers.contains(&hwnd) {
                    peers.push(hwnd);
                }
            });
        }
    }

    unsafe extern "system" fn moving(
        hwnd: HWND,
        msg: u32,
        wp: usize,
        lp: isize,
        id: usize,
        _: usize,
    ) -> isize {
        if msg == WM_NCDESTROY {
            PEERS.with(|peers| peers.borrow_mut().retain(|&peer| peer != hwnd as isize));
            RemoveWindowSubclass(hwnd, moving, id);
        }
        if msg == WM_MOVING && lp != 0 && GetKeyState(0x12) >= 0 {
            // WM_MOVING supplies a writable proposed screen rectangle in physical pixels.
            let rect = &mut *(lp as *mut Rect);
            let monitor = MonitorFromRect(rect, 2); // MONITOR_DEFAULTTONEAREST
            PEERS.with(|peers| {
                let peers = peers.borrow();
                let visible = peers.iter().copied().filter_map(|peer| {
                    let other = peer as HWND;
                    if other == hwnd || IsWindowVisible(other) == 0 || IsIconic(other) != 0 {
                        return None;
                    }
                    let mut bounds = Rect::default();
                    (GetWindowRect(other, &mut bounds) != 0
                        && MonitorFromRect(&bounds, 2) == monitor)
                        .then_some(bounds)
                });
                *rect = aligned(*rect, visible, GetDpiForWindow(hwnd));
            });
            return 1;
        }
        DefSubclassProc(hwnd, msg, wp, lp)
    }
}

#[cfg(target_os = "windows")]
pub(super) unsafe fn attach(hwnd: isize) {
    native::attach(hwnd);
}

#[cfg(test)]
mod tests {
    use super::*;
    fn rect(x: i32, y: i32, w: i32, h: i32) -> Rect {
        Rect {
            left: x,
            top: y,
            right: x + w,
            bottom: y + h,
        }
    }
    #[test]
    fn snaps_touching_edges_and_centres_independently() {
        let peer = rect(100, 100, 200, 200);
        assert_eq!(
            aligned(rect(306, 157, 100, 80), [peer].into_iter(), 96),
            rect(300, 160, 100, 80)
        );
        assert_eq!(
            aligned(rect(145, 305, 100, 80), [peer].into_iter(), 96),
            rect(150, 300, 100, 80)
        );
    }
    #[test]
    fn chooses_nearest_and_releases_outside_threshold() {
        let a = rect(0, 0, 100, 100);
        let b = rect(0, 130, 105, 100);
        assert_eq!(
            aligned(rect(104, 55, 120, 160), [a, b].into_iter(), 96).left,
            105
        );
        assert_eq!(
            aligned(rect(115, 55, 120, 160), [a, b].into_iter(), 96).left,
            115
        );
        assert_eq!(
            aligned(rect(104, 550, 120, 160), [a].into_iter(), 96).left,
            104
        );
    }
    #[test]
    fn aligns_a_column_across_the_desktop_without_joining_distant_corners() {
        let peer = rect(400, 0, 200, 100);
        assert_eq!(
            aligned(rect(403, 600, 120, 80), [peer].into_iter(), 96).left,
            400
        );
        assert_eq!(
            aligned(rect(442, 600, 120, 80), [peer].into_iter(), 96).left,
            440
        );
        assert_eq!(
            aligned(rect(604, 600, 120, 80), [peer].into_iter(), 96).left,
            604
        );
    }
    #[test]
    fn scales_with_dpi_and_supports_negative_monitor_coordinates() {
        let proposed = rect(-286, -102, 90, 80);
        let peer = rect(-400, -100, 100, 80);
        assert_eq!(
            aligned(proposed, [peer].into_iter(), 192),
            rect(-300, -100, 90, 80)
        );
        assert_eq!(aligned(proposed, [peer].into_iter(), 96).left, -286);
    }
}
