Welcome to os-specific-runner's documentation!
===============================================

Introduction
------------
``os-specific-runner`` is a GitHub Action that runs a different shell command
per operating system. It supports Linux, macOS, Windows, AIX, FreeBSD, OpenBSD,
and SunOS, with configurable shells including ``bash``, ``zsh``, ``sh``,
``pwsh``, ``powershell``, ``cmd``, ``python``, and ``python3``.

Quick Start
-----------
Add the action to any workflow step and supply the command you want to run
per platform:

.. code-block:: yaml

    - name: Run OS-specific command
      uses: carlkidcrypto/os-specific-runner@v2026.12.29-alpha.0
      with:
        linux: echo "Hello from Linux"
        macos: echo "Hello from macOS"
        windows: echo "Hello from Windows"

Specifying a Shell
------------------
Each platform also accepts a ``*Shell`` input that selects the interpreter:

.. code-block:: yaml

    - name: Run Python on Linux
      uses: carlkidcrypto/os-specific-runner@v2026.12.29-alpha.0
      with:
        linux: |
          print("Hello from Python on Linux!")
        linuxShell: python3

Working Directory
-----------------
Use the ``working_directory`` input to specify a subdirectory (relative to
``os.tmpdir()``) where the generated temporary script file is written. Leave it
empty to use the default scratch directory
(``<tmpdir>/carlkidcrypto/os-specific-runner``).

.. note::

   ``working_directory`` only controls where the temporary script file is
   stored; it does **not** change the execution working directory (``cwd``) of
   the spawned command.

.. code-block:: yaml

    - name: Write temporary script to a custom scratch subdirectory
      uses: carlkidcrypto/os-specific-runner@v2026.12.29-alpha.0
      with:
        linux: echo "Temporary script stored under <tmpdir>/my_project"
        working_directory: my_project

Supported Platforms and Default Shells
--------------------------------------
The action detects the host platform via Node.js ``os.platform()`` and selects
the matching command and shell inputs. When a command input is omitted for a
supported platform, it defaults to ``echo "No command specified for <os>"``.
If ``os.platform()`` returns any other value, the step fails immediately with
``Unrecognized os <platform>``.

.. list-table::
   :header-rows: 1
   :widths: 20 20 20 20 20

   * - Operating System
     - ``os.platform()``
     - Command Input
     - Shell Input
     - Default Shell
   * - Linux
     - ``linux``
     - ``linux``
     - ``linuxShell``
     - ``bash``
   * - macOS
     - ``darwin``
     - ``macos``
     - ``macosShell``
     - ``zsh``
   * - Windows
     - ``win32``
     - ``windows``
     - ``windowsShell``
     - ``pwsh``
   * - AIX
     - ``aix``
     - ``aix``
     - ``aixShell``
     - ``sh``
   * - FreeBSD
     - ``freebsd``
     - ``freebsd``
     - ``freebsdShell``
     - ``sh``
   * - OpenBSD
     - ``openbsd``
     - ``openbsd``
     - ``openbsdShell``
     - ``sh``
   * - SunOS
     - ``sunos``
     - ``sunos``
     - ``sunosShell``
     - ``sh``

Supported Shells
----------------
The following built-in shells are available out of the box:

.. list-table::
   :header-rows: 1
   :widths: 15 15 70

   * - Shell name
     - Temp file extension
     - Command template
   * - ``bash``
     - *(none)*
     - ``bash --noprofile --norc -eo pipefail {0}``
   * - ``sh``
     - *(none)*
     - ``sh -e {0}``
   * - ``zsh``
     - *(none)*
     - ``zsh -e {0}``
   * - ``pwsh``
     - ``.ps1``
     - ``pwsh -command "& '{0}'; if ((Test-Path -LiteralPath variable:\LASTEXITCODE)) { exit $LASTEXITCODE }"``
   * - ``powershell``
     - ``.ps1``
     - ``powershell -command "& '{0}'; if ((Test-Path -LiteralPath variable:\LASTEXITCODE)) { exit $LASTEXITCODE }"``
   * - ``cmd``
     - ``.cmd``
     - ``cmd.exe /D /E:ON /V:OFF /S /C "CALL "{0}""``
   * - ``python``
     - ``.py``
     - ``python {0}``
   * - ``python3``
     - ``.py``
     - ``python3 {0}``

You may also pass any custom shell command string as the ``*Shell`` input
value. It is treated as a template just like the built-in shells above (with no
file extension appended to the temporary script), so include a ``{0}``
placeholder where the temporary script file path should be substituted (e.g.
``fish {0}``).

For general project information and the full list of action inputs, see the
`GitHub repository <https://github.com/carlkidcrypto/os-specific-runner>`_.

.. toctree::
   :maxdepth: 2
   :caption: API Reference:

   index_js
   lib_js

.. toctree::
   :maxdepth: 2
   :caption: Specifications:

   software_requirements

Indices and tables
==================

* :ref:`genindex`
* :ref:`search`
