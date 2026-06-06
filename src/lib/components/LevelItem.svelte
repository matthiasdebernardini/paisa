<script lang="ts">
  import _ from "lodash";

  export let title: string;
  export let value: string;
  export let small: boolean = false;
  export let narrow: boolean = false;
  export let color: string = null;
  export let subtitle: string = null;
</script>

<div class="level-item {narrow && 'is-narrow'} has-text-left" class:small>
  <div>
    <p class="heading">{title}</p>
    {#if color}
      <p class="title" style="padding: 5px; color: {color};">{value}</p>
    {:else}
      <p class="title has-text-grey-dark">{value}</p>
    {/if}
    {#if !_.isEmpty(subtitle)}
      <div class="sub-title">{@html subtitle}</div>
    {/if}
  </div>
</div>

<style lang="scss">
  @import "bulma/sass/utilities/_all.sass";

  .level-item.small {
    .title {
      font-size: 1.25rem !important;
      line-height: 1.5rem !important;
    }
  }

  // Swiss caps label — uppercase with tracking does the structural work
  .heading {
    font-weight: 400 !important;
    font-size: 0.8rem !important;
    text-transform: uppercase !important;
    letter-spacing: 0.08em !important;
    margin-bottom: 0.15rem !important;
  }

  // Swiss KPI figure — tabular IBM Plex Mono
  .title {
    font-family: "IBM Plex Mono", "Roboto Mono Variable", monospace !important;
    font-variant-numeric: tabular-nums;
    font-weight: 600 !important;
    font-size: 1.75rem !important;
    line-height: 2rem !important;
    padding-left: 0 !important;
    padding-bottom: 0 !important;
    margin-bottom: 0 !important;
  }

  @include widescreen {
    .title {
      font-size: 2.25rem !important;
      line-height: 2.5rem !important;
    }

    .level-item.small {
      .title {
        font-size: 1.5rem !important;
        line-height: 1.75rem !important;
      }
    }
  }

  .sub-title {
    font-weight: normal !important;
    font-size: 0.75rem !important;
  }
</style>
