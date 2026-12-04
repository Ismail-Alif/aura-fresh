<script>
  import { onMount } from "svelte";
  import { trackViewContent, whenFbqReady } from "../lib/metaPixel";

  export let product;

  let fired = false;

  onMount(() => {
    if (fired || !product) return;
    return whenFbqReady(() => {
      if (fired) return;
      fired = true;
      trackViewContent(product);
    });
  });
</script>
