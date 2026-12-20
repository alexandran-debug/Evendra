import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';

import * as SecureStore from 'expo-secure-store';

import {
  login,
  register,
  getStoredToken,
  getCurrentUser,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  logout,
  getEventImageUrl,
} from '../src/services/api';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

function mockResponse(
  data: unknown,
  ok = true,
  status = 200,
): Response {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(data as never),
  } as unknown as Response;
}

let mockFetch: any;

const user = {
  id: 1,
  name: 'Usuario de prueba',
  email: 'prueba@evendra.cl',
};

const event = {
  id: 1,
  title: 'Evento de prueba',
  description: 'Descripción',
  category: 'Cultural',
  event_date: '2027-01-15 18:00:00',
  location: 'Santiago',
  latitude: '-33.4489000',
  longitude: '-70.6693000',
  price: '5000.00',
  capacity: 50,
  image_path: null,
  user_id: 1,
};

const payload = {
  title: 'Evento de prueba',
  description: 'Descripción',
  category: 'Cultural',
  event_date: '2027-01-15 18:00:00',
  location: 'Santiago',
  latitude: -33.4489,
  longitude: -70.6693,
  price: 5000,
  capacity: 50,
};

describe('Servicio API de Evendra', () => {
  beforeEach(() => {
    mockFetch = jest.fn();
    globalThis.fetch = mockFetch;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('inicia sesión y guarda el token', async () => {
    mockFetch.mockResolvedValue(
      mockResponse({
        message: 'Inicio de sesión correcto',
        user,
        token: 'token-prueba',
        token_type: 'Bearer',
      }),
    );

    const result = await login('prueba@evendra.cl', 'Evendra2026!');

    expect(result.user).toEqual(user);
    expect(result.token).toBe('token-prueba');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'evendra_auth_token',
      'token-prueba',
    );
  });

  test('rechaza el inicio de sesión cuando la API devuelve error', async () => {
    mockFetch.mockResolvedValue(
      mockResponse({ message: 'Credenciales incorrectas' }, false, 422),
    );

    await expect(
      login('prueba@evendra.cl', 'incorrecta'),
    ).rejects.toThrow('Credenciales incorrectas');

    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  test('registra un usuario y almacena su token', async () => {
    mockFetch.mockResolvedValue(
      mockResponse({
        message: 'Usuario registrado',
        user,
        token: 'token-registro',
        token_type: 'Bearer',
      }),
    );

    const result = await register(
      'Usuario de prueba',
      'prueba@evendra.cl',
      'Evendra2026!',
    );

    expect(result.token).toBe('token-registro');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'evendra_auth_token',
      'token-registro',
    );
  });

  test('recupera el token almacenado', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('token-guardado' as never);

    await expect(getStoredToken()).resolves.toBe('token-guardado');
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith(
      'evendra_auth_token',
    );
  });

  test('consulta el usuario autenticado enviando el token', async () => {
    mockFetch.mockResolvedValue(mockResponse({ user }));

    const result = await getCurrentUser('token-prueba');

    expect(result).toEqual(user);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://192.168.1.114:8000/api/user',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer token-prueba',
        }),
      }),
    );
  });

  test('obtiene la lista de eventos', async () => {
    mockFetch.mockResolvedValue(mockResponse({ events: [event] }));

    const result = await getEvents('token-prueba');

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Evento de prueba');
  });

  test('crea un evento enviando sus datos y coordenadas GPS', async () => {
    mockFetch.mockResolvedValue(mockResponse({ event }));

    const result = await createEvent('token-prueba', payload);

    expect(result).toEqual(event);

    const requestOptions = mockFetch.mock.calls[0][1];
    expect(requestOptions.method).toBe('POST');
    expect(JSON.parse(requestOptions.body)).toEqual(payload);
  });

  test('actualiza un evento existente', async () => {
    mockFetch.mockResolvedValue(
      mockResponse({ event: { ...event, title: 'Evento actualizado' } }),
    );

    const result = await updateEvent('token-prueba', 1, {
      ...payload,
      title: 'Evento actualizado',
    });

    expect(result.title).toBe('Evento actualizado');
    expect(mockFetch.mock.calls[0][0]).toBe(
      'http://192.168.1.114:8000/api/events/1',
    );
    expect(mockFetch.mock.calls[0][1].method).toBe('PUT');
  });

  test('elimina un evento', async () => {
    mockFetch.mockResolvedValue(mockResponse({ message: 'Evento eliminado' }));

    await expect(deleteEvent('token-prueba', 1)).resolves.toBeUndefined();

    expect(mockFetch.mock.calls[0][0]).toBe(
      'http://192.168.1.114:8000/api/events/1',
    );
    expect(mockFetch.mock.calls[0][1].method).toBe('DELETE');
  });

  test('cierra sesión y elimina el token almacenado', async () => {
    mockFetch.mockResolvedValue(mockResponse({ message: 'Sesión cerrada' }));

    await logout('token-prueba');

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'evendra_auth_token',
    );
  });

  test('elimina el token incluso si falla la petición de cierre de sesión', async () => {
    mockFetch.mockResolvedValue(
      mockResponse({ message: 'Error del servidor' }, false, 500),
    );

    await expect(logout('token-prueba')).rejects.toThrow(
      'Error del servidor',
    );

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'evendra_auth_token',
    );
  });

  test('genera correctamente la URL de una imagen', () => {
    expect(getEventImageUrl('events/foto.jpg')).toBe(
      'http://192.168.1.114:8000/storage/events/foto.jpg',
    );
  });

  test('devuelve null cuando el evento no tiene imagen', () => {
    expect(getEventImageUrl(null)).toBeNull();
  });
});