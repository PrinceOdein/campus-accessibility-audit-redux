<template>
  <div class="form-wrapper">
    <h2>Report an Accessibility Issue</h2>

    <!-- Success message shown after submission -->
    <div v-if="submitted" class="alert success">
      ✅ Issue submitted successfully! Thank you.
      <button @click="resetForm">Submit another</button>
    </div>

    <!-- The form — hidden after successful submission -->
    <form v-else @submit.prevent="handleSubmit" novalidate>

      <!-- Category -->
      <div class="field">
        <label for="category">Category *</label>
        <select id="category" v-model="form.category">
          <option value="">-- Select a category --</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <span class="error" v-if="errors.category">{{ errors.category }}</span>
      </div>

      <!-- Description -->
      <div class="field">
        <label for="description">Description *</label>
        <textarea
          id="description"
          v-model="form.description"
          rows="4"
          placeholder="Describe the barrier in detail..."
        ></textarea>
        <span class="hint">{{ form.description.length }}/1000 characters</span>
        <span class="error" v-if="errors.description">{{ errors.description }}</span>
      </div>

      <!-- Location -->
      <div class="field">
        <label>Location *</label>
        <div class="location-row">
          <input
            type="number"
            v-model="form.latitude"
            placeholder="Latitude"
            step="any"
          />
          <input
            type="number"
            v-model="form.longitude"
            placeholder="Longitude"
            step="any"
          />
          <button type="button" class="gps-btn" @click="getLocation" :disabled="gettingLocation">
            {{ gettingLocation ? '📍 Getting...' : '📍 Use My Location' }}
          </button>
        </div>
        <span class="error" v-if="errors.location">{{ errors.location }}</span>
      </div>

      <!-- Reporter name (optional) -->
      <div class="field">
        <label for="reported_by">Your Name <span class="optional">(optional — leave blank to report anonymously)</span></label>
        <input id="reported_by" type="text" v-model="form.reported_by" placeholder="Anonymous" />
      </div>

      <!-- Duplicate warning -->
      <div v-if="duplicateWarning" class="alert warning">
        ⚠️ A similar issue in this category was recently reported nearby. Are you sure you want to submit?
        <div class="warning-actions">
          <button type="submit" class="btn-secondary">Yes, submit anyway</button>
          <button type="button" @click="duplicateWarning = false" class="btn-ghost">Cancel</button>
        </div>
      </div>

      <!-- Submit -->
      <div class="form-footer" v-if="!duplicateWarning">
        <span class="error" v-if="errors.general">{{ errors.general }}</span>
        <button type="submit" class="btn-primary" :disabled="issuesStore.loading">
          {{ issuesStore.loading ? 'Submitting...' : 'Submit Report' }}
        </button>
      </div>

    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useIssuesStore } from '../stores/issues'

const issuesStore = useIssuesStore()

// All the categories a user can pick from
const categories = [
  'Broken Elevator',
  'Blocked Ramp',
  'Inaccessible Route',
  'Missing Signage',
  'Broken Door',
  'No Audio Signal',
  'Other',
]

// The form data — v-model binds these to the inputs above
const form = reactive({
  category: '',
  description: '',
  latitude: '',
  longitude: '',
  reported_by: '',
})

// Validation error messages — shown below each field
const errors = reactive({
  category: '',
  description: '',
  location: '',
  general: '',
})

const submitted = ref(false)
const gettingLocation = ref(false)
const duplicateWarning = ref(false)

// --- VALIDATION ---
// Returns true if the form is valid, false if not
function validate() {
  // Clear previous errors first
  errors.category = ''
  errors.description = ''
  errors.location = ''
  errors.general = ''

  let valid = true

  if (!form.category) {
    errors.category = 'Please select a category.'
    valid = false
  }

  if (!form.description || form.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.'
    valid = false
  }

  if (form.description.length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters.'
    valid = false
  }

  if (!form.latitude || !form.longitude) {
    errors.location = 'Please provide a location. Use the GPS button or enter coordinates manually.'
    valid = false
  }

  const lat = parseFloat(form.latitude)
  const lng = parseFloat(form.longitude)

  if (isNaN(lat) || lat < -90 || lat > 90) {
    errors.location = 'Latitude must be a number between -90 and 90.'
    valid = false
  }

  if (isNaN(lng) || lng < -180 || lng > 180) {
    errors.location = 'Longitude must be a number between -180 and 180.'
    valid = false
  }

  return valid
}

// --- DUPLICATE DETECTION ---
// Check if a similar issue already exists nearby (within ~100 metres)
function isDuplicate() {
  const lat = parseFloat(form.latitude)
  const lng = parseFloat(form.longitude)

  return issuesStore.issues.some(issue => {
    if (issue.category !== form.category) return false

    const latDiff = Math.abs(issue.latitude - lat)
    const lngDiff = Math.abs(issue.longitude - lng)

    // 0.001 degrees ≈ 100 metres
    return latDiff < 0.001 && lngDiff < 0.001
  })
}

// --- GPS ---
function getLocation() {
  if (!navigator.geolocation) {
    errors.location = 'Your browser does not support GPS location.'
    return
  }

  gettingLocation.value = true

  navigator.geolocation.getCurrentPosition(
    (position) => {
      // Success — fill in the coordinates
      form.latitude = position.coords.latitude.toFixed(6)
      form.longitude = position.coords.longitude.toFixed(6)
      gettingLocation.value = false
    },
    (error) => {
      // Failed — show a helpful message
      errors.location = 'Could not get your location. Please enter coordinates manually.'
      gettingLocation.value = false
    }
  )
}

// --- SUBMIT ---
async function handleSubmit() {
  // Step 1: Validate
  if (!validate()) return

  // Step 2: Check for duplicates (only on first submit attempt)
  if (!duplicateWarning.value && isDuplicate()) {
    duplicateWarning.value = true
    return
  }

  // Step 3: Send to PocketBase
  duplicateWarning.value = false

  const result = await issuesStore.createIssue({
    category: form.category,
    description: form.description.trim(),
    latitude: parseFloat(form.latitude),
    longitude: parseFloat(form.longitude),
    reported_by: form.reported_by.trim() || 'anonymous',
  })

  if (result.success) {
    submitted.value = true
  } else {
    errors.general = issuesStore.error || 'Something went wrong. Please try again.'
  }
}

// Reset the form so the user can submit another
function resetForm() {
  form.category = ''
  form.description = ''
  form.latitude = ''
  form.longitude = ''
  form.reported_by = ''
  submitted.value = false
}
</script>

<style scoped>
.form-wrapper {
  background: white;
  border: 1px solid #dce1e7;
  border-radius: 12px;
  padding: 2rem;
  max-width: 640px;
}

h2 { font-size: 1.3rem; margin-bottom: 1.5rem; color: #1a1a2e; }

.field { margin-bottom: 1.25rem; display: flex; flex-direction: column; gap: 0.35rem; }

label { font-weight: 600; font-size: 0.9rem; color: #333; }
.optional { font-weight: 400; color: #777; font-size: 0.82rem; }

input, select, textarea {
  border: 1px solid #ccc;
  border-radius: 6px;
  padding: 0.6rem 0.75rem;
  font-size: 0.95rem;
  font-family: inherit;
  transition: border 0.2s;
}
input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: #1a73e8;
  box-shadow: 0 0 0 3px rgba(26,115,232,0.1);
}

textarea { resize: vertical; }

.hint { font-size: 0.78rem; color: #888; }
.error { font-size: 0.82rem; color: #c62828; font-weight: 500; }

.location-row { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
.location-row input { flex: 1; min-width: 120px; }

.gps-btn {
  background: #e8f0fe;
  color: #1a73e8;
  border: 1px solid #1a73e8;
  border-radius: 6px;
  padding: 0.6rem 0.9rem;
  cursor: pointer;
  font-size: 0.88rem;
  white-space: nowrap;
}
.gps-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.alert {
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}
.alert.success { background: #e8f5e9; color: #2e7d32; }
.alert.warning { background: #fff8e1; color: #e65100; }

.alert.success button {
  display: block;
  margin-top: 0.5rem;
  background: none;
  border: 1px solid #2e7d32;
  color: #2e7d32;
  padding: 0.3rem 0.75rem;
  border-radius: 5px;
  cursor: pointer;
}

.warning-actions { display: flex; gap: 0.5rem; margin-top: 0.75rem; }

.form-footer { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; }

.btn-primary {
  background: #1a73e8;
  color: white;
  border: none;
  padding: 0.65rem 1.5rem;
  border-radius: 6px;
  font-size: 0.95rem;
  cursor: pointer;
  font-weight: 600;
}
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary:hover:not(:disabled) { background: #1558b0; }

.btn-secondary {
  background: white;
  color: #e65100;
  border: 1px solid #e65100;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.88rem;
}
.btn-ghost {
  background: none;
  border: none;
  color: #555;
  cursor: pointer;
  font-size: 0.88rem;
  text-decoration: underline;
}
</style>