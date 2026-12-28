MODELS
======
Setup fills these folders. The big files are not in GitHub.

audio\higgs-tts-3-4b      9.3 GB  Higgs TTS 3, speaks all voices. Used in step "voices".
image\flux-2-klein-4b     8.3 GB  FLUX.2 klein 4B, paints the cover. Used in step "the cover".
    flux-2-klein-4b-fp8.safetensors    the painter
    qwen_3_4b_fp4_flux2.safetensors    reads the description
    flux2-vae.safetensors              turns its result into a picture
video\                    empty on purpose: videos are drawn by our own 3D code, without a model.

Something wrong with one of them? Delete its folder and run "1 - SETUP (once)" again.
What this PC uses is written in sound\local.json. Logs: stories\<name>\sound\log.txt for the
voices, out\cover\<name>-log.txt and out\comfy\log.txt for the cover.
