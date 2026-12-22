// components/BackgroundVideo.vue
<script setup>
import av1Src from '../../assets/videos/blur-av1.mp4';
import h264Src from '../../assets/videos/blur-h264.mp4';
import posterSrc from '../../assets/videos/blur-poster.webp';
</script>

<template>
  <div class="video-container">
    <video autoplay loop muted playsinline :poster="posterSrc" class="background-video">
      <!-- Browsers take the first type they support: AV1, else H.264 -->
      <source :src="av1Src" type='video/mp4; codecs="av01.0.08M.08"' />
      <source :src="h264Src" type="video/mp4" />
    </video>
  </div>
</template>

<style scoped>
.video-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.background-video {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  min-width: 100%;
  min-height: 100%;
  width: auto;
  height: auto;
  object-fit: cover;
  z-index: 1;
}
</style>
