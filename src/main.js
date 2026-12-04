import { mount } from 'svelte';
import './app.css';
import Root from './Root.svelte';

const target = document.getElementById('app');
if (target) {
  target.replaceChildren();
}
document.documentElement.classList.remove('af-dash');

const app = mount(Root, {
  target,
});

export default app;
