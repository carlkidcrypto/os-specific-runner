import { formatShell, getTempWorkingDir, fileExtensions, builtInShells } from '../lib.js';
import { tmpdir } from 'os';
import { join } from 'path';

describe('formatShell', () => {
    test('replaces {0} placeholder with file path', () => {
        expect(formatShell('bash --noprofile {0}', '/tmp/script.sh')).toBe('bash --noprofile /tmp/script.sh');
    });

    test('replaces multiple placeholders', () => {
        expect(formatShell('{0} and {1}', 'a', 'b')).toBe('a and b');
    });

    test('leaves template unchanged when no args are given', () => {
        expect(formatShell('echo hello')).toBe('echo hello');
    });

    test('handles out-of-range placeholder gracefully', () => {
        expect(formatShell('{1}', 'only-zero')).toBe('');
    });
});

describe('getTempWorkingDir', () => {
    test('returns default path when working_directory is empty', () => {
        const result = getTempWorkingDir('');
        expect(result).toBe(join(tmpdir(), 'carlkidcrypto', 'os-specific-runner'));
    });

    test('appends working_directory to tmpdir', () => {
        const result = getTempWorkingDir('my_dir/sub');
        expect(result).toBe(join(tmpdir(), 'my_dir/sub'));
    });

    test('uses os.tmpdir() (not hardcoded /tmp/)', () => {
        const result = getTempWorkingDir('test');
        expect(result.startsWith(tmpdir())).toBe(true);
    });
});

describe('fileExtensions', () => {
    test.each([
        ['cmd', '.cmd'],
        ['pwsh', '.ps1'],
        ['powershell', '.ps1'],
        ['bash', undefined],
        ['python', '.py'],
        ['python3', '.py'],
    ])('%s maps to %s', (shell, expected) => {
        expect(fileExtensions[shell]).toBe(expected);
    });
});

describe('builtInShells', () => {
    test('all shells have a template containing {0}', () => {
        for (const shell of ['bash', 'pwsh', 'python', 'python3', 'sh', 'cmd', 'powershell', 'zsh']) {
            expect(builtInShells[shell]).toContain('{0}');
        }
    });

    test.each([
        ['bash', '/tmp/script.sh', 'bash --noprofile --norc -eo pipefail /tmp/script.sh'],
        [
            'pwsh',
            'C:\\script.ps1',
            "pwsh -command \"& 'C:\\script.ps1'; if ((Test-Path -LiteralPath variable:\\LASTEXITCODE)) { exit $LASTEXITCODE }\"",
        ],
        [
            'powershell',
            'C:\\script.ps1',
            "powershell -command \"& 'C:\\script.ps1'; if ((Test-Path -LiteralPath variable:\\LASTEXITCODE)) { exit $LASTEXITCODE }\"",
        ],
        ['cmd', 'C:\\script.cmd', 'cmd.exe /D /E:ON /V:OFF /S /C "CALL "C:\\script.cmd""'],
        ['python', '/tmp/script.py', 'python /tmp/script.py'],
        ['python3', '/tmp/script.py', 'python3 /tmp/script.py'],
        ['sh', '/tmp/script.sh', 'sh -e /tmp/script.sh'],
        ['zsh', '/tmp/script.sh', 'zsh -e /tmp/script.sh'],
    ])('%s template formats correctly', (shell, scriptPath, expected) => {
        expect(formatShell(builtInShells[shell], scriptPath)).toBe(expected);
    });
});

describe('platform inputs and default shells', () => {
    test.each([
        ['aix', 'sh'],
        ['freebsd', 'sh'],
        ['openbsd', 'sh'],
        ['sunos', 'sh'],
        ['linux', 'bash'],
        ['macos', 'zsh'],
        ['windows', 'pwsh'],
    ])('%s default shell (%s) is defined', (_platform, shell) => {
        expect(builtInShells[shell]).toBeDefined();
    });
});
