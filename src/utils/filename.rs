#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FilenameValidationError {
    Empty,
    InvalidChars,
}

pub fn validate_filename(file_name: &str) -> Result<(), FilenameValidationError> {
    if file_name.is_empty() {
        return Err(FilenameValidationError::Empty);
    }

    if file_name == "."
        || file_name.contains(['/', '\\', ':'])
        || file_name.contains("..")
        || file_name.chars().any(char::is_control)
    {
        return Err(FilenameValidationError::InvalidChars);
    }
    #[cfg(windows)]
    {
        let stem = file_name
            .split('.')
            .next()
            .unwrap_or_default()
            .trim_end()
            .to_ascii_uppercase();
        if file_name.ends_with([' ', '.'])
            || matches!(
                stem.as_str(),
                "CON" | "PRN" | "AUX" | "NUL" | "CONIN$" | "CONOUT$"
            )
            || (stem.starts_with("COM") || stem.starts_with("LPT"))
                && stem[3..].parse::<u8>().is_ok()
        {
            return Err(FilenameValidationError::InvalidChars);
        }
    }

    Ok(())
}
