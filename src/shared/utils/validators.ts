export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return "El email es obligatorio.";
  }

  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email) ? null : "Ingresa un email válido.";
}

export function validateRequired(value: string, label: string): string | null {
  return value.trim() ? null : `${label} es obligatorio.`;
}

export function validatePassword(password: string): string | null {
  if (!password.trim()) {
    return "La contraseña es obligatoria.";
  }
  return password.length >= 6
    ? null
    : "La contraseña debe tener al menos 6 caracteres.";
}

export function validatePasswordMatch(
  password: string,
  confirmPassword: string,
): string | null {
  if (!confirmPassword.trim()) {
    return "Confirma tu contraseña.";
  }
  return password === confirmPassword ? null : "Las contraseñas no coinciden.";
}

export function validateProjectName(name: string): string | null {
  return name.trim() ? null : "El nombre del proyecto es obligatorio.";
}

export function validateProjectDescription(description: string): string | null {
  return description.trim()
    ? null
    : "Agrega una breve descripción del proyecto.";
}

export function validateRoomType(roomType: string): string | null {
  return roomType ? null : "Selecciona el tipo de ambiente.";
}

export function validateDecorativeStyle(style: string): string | null {
  return style ? null : "Selecciona un estilo decorativo.";
}
