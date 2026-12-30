//! NSIS passes the old process arguments through to the new executable. A
//! user-requested update must bring back the window even after a tray launch.
use std::{fs, path::Path, time::Duration};

pub(crate) fn consume() -> bool {
    std::env::current_exe().is_ok_and(|exe| {
        take_marker(
            &exe.with_file_name(".cronos-update-restart"),
            env!("CARGO_PKG_VERSION"),
        )
    })
}

fn take_marker(path: &Path, version: &str) -> bool {
    let Ok(meta) = fs::symlink_metadata(path) else {
        return false;
    };
    if !meta.is_file() {
        return false;
    }
    // If the installer couldn't restart the app, don't pop up on the next boot.
    let fresh = meta
        .modified()
        .ok()
        .and_then(|time| time.elapsed().ok())
        .is_some_and(|age| age < Duration::from_secs(120));
    let matches = fresh
        && meta.len() == version.len() as u64
        && fs::read(path).is_ok_and(|bytes| bytes == version.as_bytes());
    fs::remove_file(path).is_ok() && matches
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_one_restart_for_the_freshly_installed_version() {
        let file = std::env::temp_dir().join(format!("cronos-restart-{}", std::process::id()));
        assert!(!take_marker(&file, "1.3.21"));
        fs::write(&file, "1.3.21").unwrap();
        assert!(take_marker(&file, "1.3.21"));
        assert!(!take_marker(&file, "1.3.21"));
        fs::write(&file, "1.3.20").unwrap();
        assert!(!take_marker(&file, "1.3.21"));
        assert!(!file.exists());
        fs::write(&file, "1.3.21").unwrap();
        fs::File::options()
            .write(true)
            .open(&file)
            .unwrap()
            .set_modified(std::time::SystemTime::now() - Duration::from_secs(180))
            .unwrap();
        assert!(!take_marker(&file, "1.3.21"));
        assert!(!file.exists());
    }
}
