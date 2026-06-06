<script lang="ts">
  // agfinance — Swiss brand mark: a solid signal-red square.
  export let size = 256;
  export let animation = false;
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  class:animation
>
  <rect x="2" y="2" width="20" height="20" fill="#e2231a" />
</svg>

<style>
  .animation {
    transform-origin: center;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
</style>
