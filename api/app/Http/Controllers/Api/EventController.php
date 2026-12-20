<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventController extends Controller
{
    /**
     * Listar todos los eventos.
     */
    public function index(): JsonResponse
    {
        $events = Event::with('user:id,name')
            ->orderBy('event_date')
            ->get();

        return response()->json([
            'events' => $events,
        ]);
    }

    /**
     * Mostrar un evento específico.
     */
    public function show(Event $event): JsonResponse
    {
        $event->load('user:id,name');

        return response()->json([
            'event' => $event,
        ]);
    }

    /**
     * Crear un evento.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:100'],
            'event_date' => ['required', 'date', 'after:now'],
            'location' => ['required', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'price' => ['required', 'numeric', 'min:0'],
            'capacity' => ['nullable', 'integer', 'min:1'],
            'image_path' => ['nullable', 'string', 'max:255'],
        ]);

        $event = $request->user()->events()->create($validated);

        return response()->json([
            'message' => 'Evento creado correctamente.',
            'event' => $event,
        ], 201);
    }

    /**
     * Actualizar un evento propio.
     */
    public function update(Request $request, Event $event): JsonResponse
    {
        abort_unless(
            $event->user_id === $request->user()->id,
            403,
            'No tienes permiso para modificar este evento.'
        );

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'event_date' => ['sometimes', 'required', 'date', 'after:now'],
            'location' => ['sometimes', 'required', 'string', 'max:255'],
            'latitude' => ['sometimes', 'nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'capacity' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'image_path' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $event->update($validated);

        return response()->json([
            'message' => 'Evento actualizado correctamente.',
            'event' => $event->fresh(),
        ]);
    }


    /**
     * Subir o reemplazar la imagen de un evento propio.
     */
    public function uploadImage(Request $request, Event $event): JsonResponse
    {
        abort_unless(
            $event->user_id === $request->user()->id,
            403,
            'No tienes permiso para modificar este evento.'
        );

        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        if ($event->image_path) {
            Storage::disk('public')->delete($event->image_path);
        }

        $path = $request->file('image')->store('events', 'public');
        $event->update(['image_path' => $path]);

        return response()->json([
            'message' => 'Imagen del evento guardada correctamente.',
            'event' => $event->fresh(),
        ]);
    }
    /**
     * Eliminar un evento propio.
     */
    public function destroy(Request $request, Event $event): JsonResponse
    {
        abort_unless(
            $event->user_id === $request->user()->id,
            403,
            'No tienes permiso para eliminar este evento.'
        );

        $event->delete();

        return response()->json([
            'message' => 'Evento eliminado correctamente.',
        ]);
    }
}