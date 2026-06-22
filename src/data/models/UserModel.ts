export interface UserModel {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  defaultStyle?: string;
  unit?: "meters" | "centimeters";
}
