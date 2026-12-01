use std::time::Duration;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager,
};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_updater::UpdaterExt;

const TRAY_ID: &str = "cronos-updates";
const CHECK_INTERVAL: Duration = Duration::from_secs(5 * 60);

pub(crate) fn tray_active(app: &AppHandle) -> bool {
    app.tray_by_id(TRAY_ID).is_some()
}

pub(crate) fn start(app: &AppHandle) -> tauri::Result<()> {
    let open = MenuItem::with_id(app, "open-cronos", "CRONOS 열기", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit-cronos", "CRONOS 완전히 종료", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open, &quit])?;
    let mut tray = TrayIconBuilder::with_id(TRAY_ID)
        .tooltip("CRONOS")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open-cronos" => super::show_main_window(app),
            "quit-cronos" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if matches!(event, TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. }) {
                super::show_main_window(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;

    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let mut last_notified = String::new();
        loop {
            if !main_has_focus(&app) {
                if let Ok(updater) = app.updater() {
                    if let Ok(Some(update)) = updater.check().await {
                        if update.version != last_notified
                            && !main_has_focus(&app)
                            && app.notification().builder()
                                .title(format!("CRONOS v{}", update.version))
                                .body("새 버전이 준비됐어요. CRONOS를 열어 업데이트할 수 있습니다.")
                                .show().is_ok()
                        {
                            last_notified = update.version;
                        }
                    }
                }
            }
            tokio::time::sleep(CHECK_INTERVAL).await;
        }
    });
    Ok(())
}

fn main_has_focus(app: &AppHandle) -> bool {
    app.get_webview_window("main")
        .is_some_and(|main| main.is_focused().unwrap_or(false))
}
