import mongoose from 'mongoose';

export async function connectMongoDb(uri: string, dbName: string): Promise<void> {
  if (!uri) {
    throw new Error('MONGODB_URI is required');
  }
  await mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 8000,
  });
}

export function getDbStatus(): 'connected' | 'connecting' | 'disconnected' {
  const state = mongoose.connection.readyState;
  if (state === 1) return 'connected';
  if (state === 2) return 'connecting';
  return 'disconnected';
}
