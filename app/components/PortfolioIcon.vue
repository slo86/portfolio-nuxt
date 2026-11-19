<script setup lang="ts">
defineProps<{ name: string }>();
</script>

<template>
  <svg
    v-if="name === 'ArrowRight'"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M4 12h16m-6-6 6 6-6 6" />
  </svg>
  <svg
    v-else-if="name === 'ArrowUpRight'"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="M6 18 18 6M6 6h12v12" />
  </svg>
  <svg
    v-else-if="name === 'CloseIcon'"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
  <svg
    v-else-if="name === 'MenuIcon'"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M4 8h16M4 16h16" />
  </svg>
  <svg
    v-else-if="name === 'DownloadIcon'"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"
    />
  </svg>
  <svg
    v-else-if="name === 'Plus'"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    aria-hidden="true"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
  <svg
    v-else-if="name === 'CopyIcon'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="8"
      y="8"
      width="11"
      height="11"
      rx="2"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <path
      d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
    />
  </svg>
  <svg
    v-else-if="name === 'CheckIcon'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m5 12.5 4.2 4.2L19 7"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'UnderstandIcon'"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M17.5 31.5h13M19.5 37h9M18.5 27.5c-3.4-2-5.5-5.7-5.5-9.6C13 11.3 18.1 6 24.5 6S36 11.3 36 17.9c0 3.9-2.1 7.6-5.5 9.6-1.3.8-2 2.2-2 3.7h-8c0-1.5-.7-2.9-2-3.7Z"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'BuildIcon'"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m24 5.5 15 8.7v17.4l-15 8.7-15-8.7V14.2l15-8.7Zm0 17.4 15-8.7M24 22.9 9 14.2M24 22.9v17.4"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'ImproveIcon'"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m7 34 11.5-12 8 7L41 13.5M32.5 13.5H41V22"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'CollaborateIcon'"
    viewBox="0 0 48 48"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M16.5 23a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm15-2a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM5.5 39v-3.5c0-5 4.3-8.5 11-8.5s11 3.5 11 8.5V39h-22Zm22-10.5a15 15 0 0 1 4-.5c6 0 10 3.2 10 7.8V39h-10"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'telegram'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="m3.7 10.5 16.8-6.3-3 15.4-5.2-4-3 2.9.5-5.1 7.9-6.1-10 4.1Z"
      stroke="currentColor"
      stroke-width="1.55"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'email'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="3.5"
      y="5.5"
      width="17"
      height="13"
      rx="1.5"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <path
      d="m4.5 7 7.5 6 7.5-6"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'whatsapp'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M20.1 11.6a8.1 8.1 0 0 1-11.9 7.2L4 20l1.2-4a8.1 8.1 0 1 1 14.9-4.4Z"
      stroke="currentColor"
      stroke-width="1.55"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M9 7.9c.4 2.9 2.2 4.8 5.1 5.9l1.2-1.4 2.1 1c-.3 1.5-1.3 2.5-2.8 2.6-3.9-.5-7-3.5-7.6-7.4.1-1.1.8-1.8 2-2.1l1 2-1 1.4"
      stroke="currentColor"
      stroke-width="1.35"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
  <svg
    v-else-if="name === 'discord'"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7.1 7.3a14 14 0 0 1 9.8 0c1.6 2.4 2.5 5.1 2.6 8-1.3 1.5-2.9 2.4-4.6 3l-1.1-1.6a9 9 0 0 0 1.7-.8 8.2 8.2 0 0 1-7 0c.5.3 1.1.6 1.7.8l-1.1 1.6a11.7 11.7 0 0 1-4.6-3c.1-2.9 1-5.6 2.6-8Z"
      stroke="currentColor"
      stroke-width="1.45"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="9.2" cy="12.4" r="1" fill="currentColor" />
    <circle cx="14.8" cy="12.4" r="1" fill="currentColor" />
  </svg>
</template>
