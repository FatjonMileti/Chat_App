import mongoose from "mongoose";

interface IUser extends mongoose.Document {
  fullName: string;
  email: string;
  password: string;
  token?: string;
}

const userSchema = new mongoose.Schema<IUser>({
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  token: {
    type: String,
  },
});

const Users = mongoose.model<IUser>("User", userSchema);

export default Users;
export type { IUser };

