import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    age: {
      type: Number,
      default: null,
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'te', 'hi'],
      default: 'en',
    },
    emergencyContact: {
      name: { type: String, default: '' },
      phone: { type: String, default: '' },
      email: { type: String, default: '' },
      relationship: { type: String, default: '' },
    },
    role: {
      type: String,
      enum: ['PATIENT', 'CAREGIVER', 'DOCTOR', 'ADMIN'],
      default: 'PATIENT',
    },
    profile: {
      gender: { type: String, default: '' },
      bloodGroup: { type: String, default: '' },
      allergies: { type: [String], default: [] },
      chronicConditions: { type: [String], default: [] },
      weight: { type: String, default: '' },
      height: { type: String, default: '' },
      insuranceProvider: { type: String, default: '' },
      policyNumber: { type: String, default: '' },
    },
    settings: {
      elderMode: { type: Boolean, default: false },
      fontSize: { type: String, enum: ['normal', 'large', 'xlarge'], default: 'normal' },
      highContrast: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Custom toJSON to hide sensitive password field
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export const User = mongoose.model('User', userSchema);
