use sqlx::{SqlitePool, Row};
use tauri::State;

pub async fn run_migrations(pool: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS meta (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ciphertext TEXT NOT NULL,
            iv TEXT NOT NULL,
            tag TEXT NOT NULL,
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
        );
        "#,
    )
    .execute(pool)
    .await?;

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        "#,
    )
    .execute(pool)
    .await?;

    Ok(())
}

#[tauri::command]
pub async fn get_meta(key: String, pool: State<'_, SqlitePool>) -> Result<Option<String>, String> {
    let row = sqlx::query("SELECT value FROM meta WHERE key = ?")
        .bind(&key)
        .fetch_optional(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(row.map(|r| r.get("value")))
}

#[tauri::command]
pub async fn set_meta(key: String, value: String, pool: State<'_, SqlitePool>) -> Result<(), String> {
    sqlx::query("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)")
        .bind(&key)
        .bind(&value)
        .execute(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub async fn get_entries(pool: State<'_, SqlitePool>) -> Result<Vec<Entry>, String> {
    let rows = sqlx::query("SELECT id, ciphertext, iv, tag, created_at, updated_at FROM entries ORDER BY updated_at DESC")
        .fetch_all(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    let entries = rows
        .into_iter()
        .map(|r| Entry {
            id: r.get("id"),
            ciphertext: r.get("ciphertext"),
            iv: r.get("iv"),
            tag: r.get("tag"),
            created_at: r.get("created_at"),
            updated_at: r.get("updated_at"),
        })
        .collect();
    
    Ok(entries)
}

#[tauri::command]
pub async fn insert_entry(
    ciphertext: String,
    iv: String,
    tag: String,
    pool: State<'_, SqlitePool>
) -> Result<i64, String> {
    let now = chrono::Utc::now().timestamp_millis();
    let result = sqlx::query(
        "INSERT INTO entries (ciphertext, iv, tag, created_at, updated_at) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(&ciphertext)
    .bind(&iv)
    .bind(&tag)
    .bind(now)
    .bind(now)
    .execute(pool.inner())
    .await
    .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(result.last_insert_rowid())
}

#[tauri::command]
pub async fn update_entry(
    id: i64,
    ciphertext: String,
    iv: String,
    tag: String,
    pool: State<'_, SqlitePool>
) -> Result<(), String> {
    let now = chrono::Utc::now().timestamp_millis();
    sqlx::query(
        "UPDATE entries SET ciphertext = ?, iv = ?, tag = ?, updated_at = ? WHERE id = ?"
    )
    .bind(&ciphertext)
    .bind(&iv)
    .bind(&tag)
    .bind(now)
    .bind(id)
    .execute(pool.inner())
    .await
    .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub async fn delete_entry(id: i64, pool: State<'_, SqlitePool>) -> Result<(), String> {
    sqlx::query("DELETE FROM entries WHERE id = ?")
        .bind(id)
        .execute(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub async fn get_setting(key: String, pool: State<'_, SqlitePool>) -> Result<Option<String>, String> {
    let row = sqlx::query("SELECT value FROM settings WHERE key = ?")
        .bind(&key)
        .fetch_optional(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(row.map(|r| r.get("value")))
}

#[tauri::command]
pub async fn set_setting(key: String, value: String, pool: State<'_, SqlitePool>) -> Result<(), String> {
    sqlx::query("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
        .bind(&key)
        .bind(&value)
        .execute(pool.inner())
        .await
        .map_err(|e| format!("DB error: {}", e))?;
    
    Ok(())
}

#[derive(serde::Serialize, serde::Deserialize, Debug, Clone)]
pub struct Entry {
    pub id: i64,
    pub ciphertext: String,
    pub iv: String,
    pub tag: String,
    pub created_at: i64,
    pub updated_at: i64,
}