import { Config } from "@remotion/cli/config";

Config.setOverwriteOutput(true);
// JPEG frames are faster than PNG. Switch to "png" for transparent videos.
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
// Three.js needs WebGL while rendering; "angle" uses the GPU.
Config.setChromiumOpenGlRenderer("angle");
