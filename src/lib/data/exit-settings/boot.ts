// Imported once by the root layout: applies the System Admin's saved settings before any page reads the config.
import { settings } from './settings.svelte';

settings.load();
