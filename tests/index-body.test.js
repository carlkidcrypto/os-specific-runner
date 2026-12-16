import { jest } from '@jest/globals';

// @actions/core and @actions/exec ship as ESM-only packages, so jest's
// automock (which needs to resolve+require the real module) can't be used.
// Supplying an explicit factory avoids that resolution entirely.
const mockGetInput = jest.fn();
const mockSetFailed = jest.fn();
const mockInfo = jest.fn();
const mockExec = jest.fn();
const mockWriteFileSync = jest.fn();
const mockMkdir = jest.fn().mockResolvedValue(undefined);
const mockPlatform = jest.fn();

jest.mock('@actions/core', () => ({ getInput: mockGetInput, setFailed: mockSetFailed, info: mockInfo }), { virtual: true });
jest.mock('@actions/exec', () => ({ exec: mockExec }), { virtual: true });
jest.mock('fs', () => ({
    writeFileSync: mockWriteFileSync,
    promises: { mkdir: mockMkdir },
}));
jest.mock('os', () => ({
    platform: mockPlatform,
    tmpdir: () => '/tmp',
}));

const getInput = mockGetInput;
const setFailed = mockSetFailed;
const exec = mockExec;

describe('index.js body()', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        mockMkdir.mockResolvedValue(undefined);
    });

    afterEach(() => {
        jest.resetModules();
    });

    function setupPlatformInputs(platform, cmdKey, cmdVal, shellKey, shellVal) {
        mockPlatform.mockReturnValue(platform);
        getInput.mockImplementation((name) => {
            if (name === cmdKey) return cmdVal;
            if (name === shellKey) return shellVal;
            return '';
        });
    }

    async function loadAndRunBody() {
        // index.js invokes body() as a top-level side effect on import. Use
        // require() with resetModules() (rather than dynamic import()) so
        // each test gets a fresh module instance instead of a cached one.
        jest.resetModules();
        require('../index.js');
        // Flush several ticks of the microtask/macrotask queue so the
        // async mkdir -> writeFileSync -> exec -> setFailed chain settles
        // fully before assertions run.
        for (let i = 0; i < 5; i++) {
            await new Promise((resolve) => setImmediate(resolve));
        }
    }

    test.each([
        ['linux', 'linux', 'echo hello', 'linuxShell', 'bash'],
        ['freebsd', 'freebsd', 'echo hi', 'freebsdShell', 'custom-shell {0}'],
        ['aix', 'aix', 'echo aix', 'aixShell', 'sh'],
        ['openbsd', 'openbsd', 'echo openbsd', 'openbsdShell', 'sh'],
        ['sunos', 'sunos', 'echo sunos', 'sunosShell', 'sh'],
    ])('runs successfully on %s with %s shell', async (platform, cmdKey, cmdVal, shellKey, shellVal) => {
        setupPlatformInputs(platform, cmdKey, cmdVal, shellKey, shellVal);
        exec.mockResolvedValue(0);

        await loadAndRunBody();

        expect(mockWriteFileSync).toHaveBeenCalled();
        expect(exec).toHaveBeenCalled();
        expect(setFailed).not.toHaveBeenCalled();
    });

    test.each([
        ['darwin', 'macos', 'exit 1', 'macosShell', 'zsh', 1],
        ['win32', 'windows', 'cmd.exe /c exit 1', 'windowsShell', 'pwsh', 1],
        ['win32', 'windows', 'cmd.exe /c exit 42', 'windowsShell', 'powershell', 42],
    ])('calls setFailed when %s (%s) returns exit code %i', async (platform, cmdKey, cmdVal, shellKey, shellVal, exitCode) => {
        setupPlatformInputs(platform, cmdKey, cmdVal, shellKey, shellVal);
        exec.mockResolvedValue(exitCode);

        await loadAndRunBody();

        expect(setFailed).toHaveBeenCalledWith(`Failed with error code ${exitCode}`);
    });

    test.each(['pwsh', 'powershell'])(
        'runs successfully on windows with %s shell and propagates LASTEXITCODE check',
        async (shell) => {
            setupPlatformInputs('win32', 'windows', 'Write-Host hello', 'windowsShell', shell);
            exec.mockResolvedValue(0);

            await loadAndRunBody();

            expect(mockWriteFileSync).toHaveBeenCalledWith(
                expect.stringMatching(/\.ps1$/),
                'Write-Host hello'
            );
            expect(exec).toHaveBeenCalledWith(
                expect.stringMatching(
                    new RegExp(
                        `^${shell} -command "& '.*\\.ps1'; if \\(\\(Test-Path -LiteralPath variable:\\\\LASTEXITCODE\\)\\) \\{ exit \\$LASTEXITCODE \\}"$`
                    )
                )
            );
            expect(setFailed).not.toHaveBeenCalled();
        }
    );

    test('calls setFailed for unrecognized platform', async () => {
        mockPlatform.mockReturnValue('unknown-os');
        getInput.mockReturnValue('');

        await loadAndRunBody();

        expect(setFailed).toHaveBeenCalledWith('Unrecognized os unknown-os');
        expect(exec).not.toHaveBeenCalled();
    });

    test('catches and reports thrown errors', async () => {
        setupPlatformInputs('win32', 'windows', 'dir', 'windowsShell', 'pwsh');
        exec.mockRejectedValue(new Error('boom'));

        await loadAndRunBody();

        expect(setFailed).toHaveBeenCalledWith('boom');
    });
});
