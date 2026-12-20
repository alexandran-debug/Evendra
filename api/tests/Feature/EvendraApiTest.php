<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EvendraApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Usuario de prueba',
            'email' => 'nuevo@evendra.cl',
            'password' => 'Evendra2026!',
            'password_confirmation' => 'Evendra2026!',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['user', 'token', 'token_type']);

        $this->assertDatabaseHas('users', [
            'email' => 'nuevo@evendra.cl',
        ]);
    }

    public function test_user_can_login(): void
    {
        $user = User::factory()->create([
            'email' => 'login@evendra.cl',
            'password' => 'Evendra2026!',
        ]);

        $this->postJson('/api/login', [
            'email' => 'login@evendra.cl',
            'password' => 'Evendra2026!',
        ])->assertOk()
          ->assertJsonStructure(['user', 'token', 'token_type']);
    }

    public function test_login_rejects_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'login@evendra.cl',
            'password' => 'Evendra2026!',
        ]);

        $this->postJson('/api/login', [
            'email' => 'login@evendra.cl',
            'password' => 'incorrecta',
        ])->assertUnprocessable();
    }

    public function test_events_require_authentication(): void
    {
        $this->getJson('/api/events')->assertUnauthorized();
        $this->postJson('/api/events', [])->assertUnauthorized();
    }

    public function test_authenticated_user_can_create_list_update_and_delete_event(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum');

        $data = [
            'title' => 'Festival de prueba',
            'description' => 'Evento creado mediante pruebas automatizadas.',
            'category' => 'Música',
            'event_date' => now()->addDays(10)->toDateTimeString(),
            'location' => 'Santiago',
            'latitude' => -33.4489000,
            'longitude' => -70.6693000,
            'price' => 5000,
            'capacity' => 100,
        ];

        $create = $this->postJson('/api/events', $data);

        $create->assertCreated()
            ->assertJsonPath('event.title', 'Festival de prueba')
            ->assertJsonPath('event.user_id', $user->id);

        $eventId = $create->json('event.id');

        $this->getJson('/api/events')
            ->assertOk()
            ->assertJsonFragment(['title' => 'Festival de prueba']);

        $this->getJson("/api/events/{$eventId}")
            ->assertOk()
            ->assertJsonPath('event.id', $eventId);

        $this->putJson("/api/events/{$eventId}", [
            'title' => 'Festival actualizado',
        ])->assertOk()
          ->assertJsonPath('event.title', 'Festival actualizado');

        $this->assertDatabaseHas('events', [
            'id' => $eventId,
            'title' => 'Festival actualizado',
        ]);

        $this->deleteJson("/api/events/{$eventId}")
            ->assertOk();

        $this->assertDatabaseMissing('events', [
            'id' => $eventId,
        ]);
    }

    public function test_user_cannot_modify_or_delete_another_users_event(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $event = Event::create([
            'title' => 'Evento privado',
            'description' => 'Prueba de propiedad.',
            'category' => 'Cultura',
            'event_date' => now()->addDays(10),
            'location' => 'Santiago',
            'price' => 0,
            'user_id' => $owner->id,
        ]);

        $this->actingAs($otherUser, 'sanctum');

        $this->putJson("/api/events/{$event->id}", [
            'title' => 'Cambio no autorizado',
        ])->assertForbidden();

        $this->deleteJson("/api/events/{$event->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'title' => 'Evento privado',
        ]);
    }

    public function test_event_rejects_invalid_gps_coordinates(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum');

        $this->postJson('/api/events', [
            'title' => 'Evento con GPS inválido',
            'category' => 'Música',
            'event_date' => now()->addDays(10)->toDateTimeString(),
            'location' => 'Santiago',
            'latitude' => 120,
            'longitude' => -200,
            'price' => 0,
        ])->assertUnprocessable()
          ->assertJsonValidationErrors(['latitude', 'longitude']);
    }

    public function test_user_can_close_session_and_revoke_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('evendra-mobile')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertUnauthorized();
    }
}