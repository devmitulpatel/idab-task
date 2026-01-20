<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Settings extends Model
{
    protected $fillable = [
        'key',
        'value',
        'updated_by',
    ];

    /**
     * Get the user who last updated this setting.
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Get a setting value by key.
     *
     * @param string $key
     * @param mixed $default
     * @return mixed
     */
    public static function getValue(string $key, $default = null)
    {
        $setting = static::where('key', $key)->first();
        return $setting ? $setting->value : $default;
    }

    /**
     * Set a setting value by key.
     *
     * @param string $key
     * @param mixed $value
     * @param int|null $userId
     * @return Settings|null
     */
    public static function setValue(string $key, $value, ?int $userId = null)
    {
        // If value is null, delete the setting
        if ($value === null) {
            $setting = static::where('key', $key)->first();
            if ($setting) {
                $setting->delete();
            }
            return null;
        }

        return static::updateOrCreate(
            ['key' => $key],
            [
                'value' => (string) $value,
                'updated_by' => $userId,
            ]
        );
    }
}
