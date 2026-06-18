use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2, Algorithm, Version, Params,
};
use constant_time_eq::constant_time_eq;
use hex;
use tauri::command;

#[command]
pub async fn derive_key(password: String, salt: String) -> Result<Vec<u8>, String> {
    let salt_bytes = hex::decode(&salt).map_err(|e| format!("Invalid salt hex: {}", e))?;
    
    let params = Params::new(65536, 3, 4, Some(32)).map_err(|e| format!("Invalid params: {}", e))?;
    let argon2 = Argon2::new(Algorithm::Argon2id, Version::V0x13, params);
    
    let mut output = [0u8; 32];
    argon2
        .hash_password_into(password.as_bytes(), &salt_bytes, &mut output)
        .map_err(|e| format!("Key derivation failed: {}", e))?;
    
    Ok(output.to_vec())
}

#[command]
pub async fn verify_hash(password: String, salt: String, expected_hash: String) -> Result<bool, String> {
    let derived = derive_key(password, salt).await?;
    let expected = hex::decode(&expected_hash).map_err(|e| format!("Invalid hash hex: {}", e))?;
    
    Ok(constant_time_eq(&derived, &expected))
}

#[command]
pub async fn generate_salt() -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    Ok(hex::encode(salt.as_str().as_bytes()))
}