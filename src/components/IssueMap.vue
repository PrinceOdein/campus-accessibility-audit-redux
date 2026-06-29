<template>
  <div class="map-wrapper">
    <div id="map" ref="mapContainer"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import L from 'leaflet'
import { useIssuesStore } from '../stores/issues'

const issuesStore = useIssuesStore()
const mapContainer = ref(null)  // ref to the <div id="map"> element

let map = null         // the Leaflet map instance
let markersLayer = null  // a layer group that holds all the pins

// Status colours — used for the pin icons
const statusColors = {
  open: '#e53935',        // red
  in_progress: '#fb8c00', // orange
  resolved: '#43a047',    // green
}

// Create a circular SVG pin in the right colour
function createIcon(status) {
  const color = statusColors[status] || '#888'
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="12" fill="${color}" stroke="white" stroke-width="2.5"/>
    </svg>
  `
  return L.divIcon({
    html: svg,
    className: '',       // remove Leaflet's default white box
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  })
}

// Draw all the issue pins on the map
function renderMarkers(issues) {
  // Clear any existing pins first
  markersLayer.clearLayers()

  issues.forEach(issue => {
    if (!issue.latitude || !issue.longitude) return  // skip if no location

    const marker = L.marker([issue.latitude, issue.longitude], {
      icon: createIcon(issue.status)
    })

    // Popup that appears when a pin is clicked
    marker.bindPopup(`
      <div style="min-width: 180px; font-family: Arial, sans-serif;">
        <strong style="font-size: 0.95rem;">${issue.category}</strong>
        <p style="margin: 0.4rem 0; color: #555; font-size: 0.85rem;">${issue.description}</p>
        <span style="
          display: inline-block;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 0.78rem;
          font-weight: 600;
          background: ${statusColors[issue.status]}22;
          color: ${statusColors[issue.status]};
          text-transform: capitalize;
        ">${issue.status.replace('_', ' ')}</span>
        <p style="margin: 0.4rem 0 0; font-size: 0.78rem; color: #999;">
          ${new Date(issue.created).toLocaleDateString()}
        </p>
      </div>
    `)

    markersLayer.addLayer(marker)
  })
}

onMounted(() => {
  // Initialise Leaflet map — centre on your campus coordinates
  // Replace 4.8156 and 7.0498 with your actual campus lat/lng
  map = L.map(mapContainer.value).setView([5.43406, 7.03427], 15)

  // Add OpenStreetMap tiles (free, no API key needed)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map)

  // Create an empty layer group and add it to the map
  markersLayer = L.layerGroup().addTo(map)

  // Draw markers for whatever issues are already loaded
  renderMarkers(issuesStore.issues)
})

// Re-draw markers whenever the issues list changes
// e.g. when a new issue is submitted from the form
watch(() => issuesStore.issues, (newIssues) => {
  if (markersLayer) renderMarkers(newIssues)
}, { deep: true })
</script>

<style scoped>
.map-wrapper {
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #dce1e7;
}
#map {
  height: 420px;
  width: 100%;
}
</style>