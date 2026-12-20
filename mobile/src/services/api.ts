import { File } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = 'http://192.168.1.114:8000';
const API_URL = `${API_BASE_URL}/api`;
const TOKEN_KEY = 'evendra_auth_token';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Event {
  id: number;
  title: string;
  description: string | null;
  category: string;
  event_date: string;
  location: string;
  latitude: string | null;
  longitude: string | null;
  price: string;
  capacity: number | null;
  image_path: string | null;
  user_id: number;
  user?: { id: number; name: string };
}

export interface EventPayload {
  title: string;
  description: string | null;
  category: string;
  event_date: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  price: number;
  capacity?: number | null;
  image_path?: string | null;
}

interface AuthResponse {
  message: string;
  user: User;
  token: string;
  token_type: string;
}

interface EventsResponse {
  events: Event[];
}

interface UserResponse {
  user: User;
}

interface EventResponse {
  message: string;
  event: Event;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validationErrors = data.errors
      ? Object.values(data.errors).flat().join('\n')
      : '';

    throw new Error(
      validationErrors ||
      data.message ||
      `Error de conexión (${response.status}).`,
    );
  }

  return data as T;
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  await SecureStore.setItemAsync(TOKEN_KEY, data.token);
  return data;
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthResponse> {
  const data = await request<AuthResponse>('/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });

  await SecureStore.setItemAsync(TOKEN_KEY, data.token);
  return data;
}

export async function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function getCurrentUser(token: string): Promise<User> {
  const data = await request<UserResponse>('/user', {}, token);
  return data.user;
}

export async function getEvents(token: string): Promise<Event[]> {
  const data = await request<EventsResponse>('/events', {}, token);
  return data.events;
}

export async function createEvent(
  token: string,
  payload: EventPayload,
): Promise<Event> {
  const data = await request<EventResponse>(
    '/events',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token,
  );

  return data.event;
}

export async function updateEvent(
  token: string,
  id: number,
  payload: EventPayload,
): Promise<Event> {
  const data = await request<EventResponse>(
    `/events/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token,
  );

  return data.event;
}

export async function deleteEvent(
  token: string,
  id: number,
): Promise<void> {
  await request<{ message: string }>(
    `/events/${id}`,
    { method: 'DELETE' },
    token,
  );
}

export async function logout(token: string): Promise<void> {
  try {
    await request('/logout', { method: 'POST' }, token);
  } finally {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export function getEventImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `${API_BASE_URL}/storage/${imagePath.replace(/^\/+/, '')}`;
}

export async function uploadEventImage(
  token: string,
  eventId: number,
  imageUri: string,
): Promise<Event> {
  const formData = new FormData();
  const imageFile = new File(imageUri);
  formData.append('image', imageFile, 'event.jpg');

  const response = await fetch(`${API_URL}/events/${eventId}/image`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validationErrors = data.errors
      ? Object.values(data.errors).flat().join('\n')
      : '';
    throw new Error(validationErrors || data.message || `Error al subir imagen (${response.status}).`);
  }

  return data.event as Event;
}
