<?php
declare(strict_types=1);

/** Time-based one-time passwords (RFC 6238, SHA-1, 6 digits, 30 s) for Google Authenticator, Microsoft Authenticator, 1Password, Authy... plus one-time recovery codes. */
final class TwoFactor
{
    private const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    public static function newSecret(): string
    {
        return self::base32(random_bytes(20)); // 160 bits
    }

    public static function base32(string $bin): string
    {
        $bits = '';
        for ($i = 0, $n = strlen($bin); $i < $n; $i++) {
            $bits .= str_pad(decbin(ord($bin[$i])), 8, '0', STR_PAD_LEFT);
        }
        $out = '';
        foreach (str_split($bits, 5) as $chunk) {
            $out .= self::B32[bindec(str_pad($chunk, 5, '0'))];
        }
        return $out;
    }

    public static function unbase32(string $s): string
    {
        $s = strtoupper(preg_replace('/[^A-Za-z2-7]/', '', $s) ?? '');
        $bits = '';
        for ($i = 0, $n = strlen($s); $i < $n; $i++) {
            $bits .= str_pad(decbin((int) strpos(self::B32, $s[$i])), 5, '0', STR_PAD_LEFT);
        }
        $out = '';
        foreach (str_split($bits, 8) as $byte) {
            if (strlen($byte) === 8) {
                $out .= chr(bindec($byte));
            }
        }
        return $out;
    }

    public static function code(string $secret, int $step, int $digits = 6): string
    {
        $h = hash_hmac('sha1', pack('N2', 0, $step), self::unbase32($secret), true);
        $o = ord($h[19]) & 0x0F;
        $n = (unpack('N', substr($h, $o, 4))[1] & 0x7FFFFFFF) % (10 ** $digits);
        return str_pad((string) $n, $digits, '0', STR_PAD_LEFT);
    }

    /**
     * True when $given is the current code (one step of clock drift either way is accepted).
     * $last is the last accepted step: a code can only be used once, even inside its 30 s window.
     */
    public static function check(string $secret, string $given, int &$last, ?int $now = null): bool
    {
        $given = preg_replace('/\D/', '', $given) ?? '';
        if (strlen($given) !== 6) {
            return false;
        }
        $step = intdiv($now ?? time(), 30);
        for ($d = -1; $d <= 1; $d++) {
            $s = $step + $d;
            if ($s > $last && hash_equals(self::code($secret, $s), $given)) {
                $last = $s;
                return true;
            }
        }
        return false;
    }

    public static function uri(string $secret, string $email, string $issuer): string
    {
        return 'otpauth://totp/' . rawurlencode($issuer . ':' . $email) . '?secret=' . $secret . '&issuer=' . rawurlencode($issuer) . '&algorithm=SHA1&digits=6&period=30';
    }

    /** @return string[] 8 one-time recovery codes like "k7m2q-9xw4d" */
    public static function recoveryCodes(): array
    {
        $alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
        $out = [];
        for ($i = 0; $i < 8; $i++) {
            $c = '';
            for ($j = 0; $j < 10; $j++) {
                $c .= $alphabet[random_int(0, strlen($alphabet) - 1)];
            }
            $out[] = substr($c, 0, 5) . '-' . substr($c, 5);
        }
        return $out;
    }

    public static function hashRecovery(string $code): string
    {
        return hash('sha256', strtolower(preg_replace('/[^a-z0-9]/i', '', $code) ?? ''));
    }

    public static function group(string $secret): string
    {
        return trim(chunk_split($secret, 4, ' '));
    }
}
