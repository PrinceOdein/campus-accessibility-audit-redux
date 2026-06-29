<template>
  <div class="map-page">

    <!-- Map legend -->
    <div class="legend">
      <span class="legend-item">
        <span class="dot" style="background: #e53935"></span> Open
      </span>
      <span class="legend-item">
        <span class="dot" style="background: #fb8c00"></span> In Progress
      </span>
      <span class="legend-item">
        <span class="dot" style="background: #43a047"></span> Resolved
      </span>
    </div>

    <!-- Map -->
    <IssueMap />

    <!-- Issue table below the map -->
    <div style="margin-top: 2rem;">
      <IssueTable />
    </div>

  </div>
</template>

<script setup>
import IssueMap from '../components/IssueMap.vue'
import IssueTable from '../components/IssueTable.vue'
</script>

<style scoped>
.map-page { display: flex; flex-direction: column; gap: 1rem; }

.legend {
  display: flex;
  gap: 1.25rem;
  font-size: 0.88rem;
  color: #555;
  align-items: center;
}

.legend-item { display: flex; align-items: center; gap: 0.4rem; }

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}
</style>