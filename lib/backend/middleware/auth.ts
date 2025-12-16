import jwt from 'jsonwebtoken';

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  isAdmin: boolean;
}

export const verifyToken = (token: string): AuthUser | null => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret') as any;
    return {
      id: decoded.id,
      email: decoded.email,
      username: decoded.username,
      isAdmin: decoded.isAdmin,
    };
  } catch (error) {
    return null;
  }
};

export const getAuthUser = (authHeader?: string): AuthUser | null => {
  if (!authHeader) return null;
  
  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.slice(7) 
    : authHeader;
  
  return verifyToken(token);
};

export const generateToken = (user: Omit<AuthUser, 'isAdmin'> & { isAdmin?: boolean }) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      username: user.username,
      isAdmin: user.isAdmin || false,
    },
    process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn: '7d' }
  );
};
