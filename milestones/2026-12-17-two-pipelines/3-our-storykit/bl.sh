#!/bin/sh
# ALWAYS start Blender for this kit through this wrapper. The scripts call read_factory_settings(), and with the normal user
# folder that makes Blender empty the Python packages of the user's installed add-ons (happened 2026-12-13 to Bonsai).
# Here Blender gets its own private user folder, so it can never touch the real one.
D="$(cd "$(dirname "$0")" && pwd)"
export BLENDER_USER_RESOURCES="$(cygpath -w "$D/.blender_user")"
exec "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -y --factory-startup "$@"
