import { getInput, setFailed, info } from '@actions/core';
import { exec as _exec } from '@actions/exec';

import { join } from 'path';

// os.platform() values handled below: 'aix', 'darwin', 'freebsd', 'linux', 'openbsd', 'sunos', and 'win32'.
import { platform as _platform } from 'os';
import { promises, writeFileSync } from 'fs';
import { randomUUID } from 'crypto';

import { formatShell, getTempWorkingDir, fileExtensions, builtInShells } from './lib.js';

const PLATFORM_INPUTS = {
    aix: ['aix', 'aixShell'],
    darwin: ['macos', 'macosShell'],
    freebsd: ['freebsd', 'freebsdShell'],
    linux: ['linux', 'linuxShell'],
    openbsd: ['openbsd', 'openbsdShell'],
    sunos: ['sunos', 'sunosShell'],
    win32: ['windows', 'windowsShell'],
};

/**
 * Main GitHub Action entry point. Reads the OS-specific command and shell
 * inputs, writes the command to a temp file, then executes it via the
 * configured shell.
 * @returns {Promise<void>}
 */
async function body() {
    try {
        const working_directory = getInput('working_directory');
        const temp_working_directory = getTempWorkingDir(working_directory);
        await promises.mkdir(temp_working_directory, { recursive: true });
        let file = join(temp_working_directory, randomUUID());

        // https://docs.github.com/en/actions/reference/workflow-syntax-for-github-actions#using-a-specific-shell
        const platform = _platform();
        const inputKeys = PLATFORM_INPUTS[platform];
        if (!inputKeys) {
            setFailed('Unrecognized os ' + platform);
            return;
        }

        const command = getInput(inputKeys[0]);
        const unformattedShell = getInput(inputKeys[1]);

        const fileExtension = fileExtensions[unformattedShell] || '';
        file = file + fileExtension;

        const shellTemplate = builtInShells[unformattedShell] || unformattedShell;
        const formattedShell = formatShell(shellTemplate, file);

        writeFileSync(file, command);

        info(`About to run command ${command}`);

        const error_code = await _exec(formattedShell);

        if (error_code !== 0) {
            setFailed(`Failed with error code ${error_code}`);
        }
    } catch (error) {
        setFailed(error.message);
    }
}
void body();

