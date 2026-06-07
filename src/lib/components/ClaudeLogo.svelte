<script lang="ts">
  // Claude / Anthropic "sunburst" mark, drawn as 12 radial capsules.
  // Coral defaults to Anthropic's clay; pass `color` to override.
  export let size = "1em";
  export let color = "#D97757";

  const spokes = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill={color}
  xmlns="http://www.w3.org/2000/svg"
  role="img"
  aria-label="Claude"
>
  {#each spokes as angle}
    <rect x="11" y="1.6" width="2" height="6.9" rx="1" transform="rotate({angle} 12 12)" />
  {/each}
</svg>
