use tauri::Manager;
use vault::commands;
use vault::db;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            commands::derive_key,
            commands::verify_hash,
            commands::generate_salt,
            db::get_meta,
            db::set_meta,
            db::get_entries,
            db::insert_entry,
            db::update_entry,
            db::delete_entry,
            db::get_setting,
            db::set_setting,
        ])
        .setup(|app| {
            let db = app.state::<tauri_plugin_sql::SqlitePool>();
            tauri::async_runtime::block_on(async move {
                if let Err(e) = vault::db::run_migrations(&db).await {
                    eprintln!("Migration error: {}", e);
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}