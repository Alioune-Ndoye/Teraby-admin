<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="font-playfair text-xl font-bold text-white">Équipe</h1>
      <button @click="openModal()" class="btn-primary flex items-center gap-2 text-sm">
        <Plus :size="15" /> Ajouter un membre
      </button>
    </div>

    <!-- Loading -->
    <div v-if="store.loading" class="card p-10 text-center text-champagne/40 font-inter text-sm">
      Chargement…
    </div>

    <!-- Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <div
        v-for="m in store.members" :key="m._id"
        class="card p-5 flex flex-col items-center text-center gap-3 group"
      >
        <!-- Avatar -->
        <div class="relative">
          <img
            v-if="m.photo?.url"
            :src="m.photo.url"
            :alt="m.name"
            class="w-20 h-20 rounded-full object-cover ring-2 ring-orange-accent/40"
          />
          <div
            v-else
            class="w-20 h-20 rounded-full bg-navy-800 ring-2 ring-orange-accent/40 flex items-center justify-center text-2xl font-playfair text-champagne"
          >
            {{ m.name?.charAt(0) }}
          </div>
        </div>

        <div>
          <p class="font-playfair text-white font-semibold text-sm">{{ m.name }}</p>
          <p class="font-inter text-xs text-orange-accent mt-0.5">{{ m.role }}</p>
          <p v-if="m.bio" class="font-inter text-xs text-champagne/50 mt-1 line-clamp-2">{{ m.bio }}</p>
          <p v-if="m.specialties?.length" class="font-inter text-xs text-champagne/40 mt-1">
            {{ m.specialties.join(' · ') }}
          </p>
        </div>

        <!-- Actions -->
        <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button @click="openModal(m)" class="p-1.5 rounded bg-champagne/5 hover:bg-orange-accent/10 text-champagne/60 hover:text-orange-accent transition-colors">
            <Pencil :size="13" />
          </button>
          <button @click="confirmDelete(m)" class="p-1.5 rounded bg-champagne/5 hover:bg-red-500/10 text-champagne/60 hover:text-red-400 transition-colors">
            <Trash2 :size="13" />
          </button>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="!store.members.length" class="col-span-full card p-12 text-center text-champagne/30 font-inter text-sm">
        Aucun membre d'équipe. Ajoutez le premier ci-dessus.
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" @click.self="showModal = false">
        <div class="card w-full max-w-md p-6 space-y-4">
          <h2 class="font-playfair text-base font-bold text-white">
            {{ editing ? 'Modifier' : 'Nouveau membre' }}
          </h2>

          <form @submit.prevent="handleSubmit" class="space-y-3">
            <div>
              <label class="label">Nom</label>
              <input v-model="form.name" class="input" placeholder="Sophie Martin" required />
            </div>
            <div>
              <label class="label">Rôle</label>
              <input v-model="form.role" class="input" placeholder="Cheffe d'équipe" required />
            </div>
            <div>
              <label class="label">Bio</label>
              <textarea v-model="form.bio" class="input" rows="3" placeholder="Passionnée par la propreté et le service d'excellence…" />
            </div>
            <div>
              <label class="label">Spécialités (séparées par virgule)</label>
              <input v-model="form.specialtiesRaw" class="input" placeholder="Luxe, Déménagement" />
            </div>
            <div>
              <label class="label">LinkedIn URL (optionnel)</label>
              <input v-model="form.linkedin" class="input" placeholder="https://linkedin.com/in/…" type="url" />
            </div>
            <div>
              <label class="label">Photo</label>
              <input type="file" accept="image/*" @change="onPhotoChange"
                class="input file:mr-3 file:py-1 file:px-3 file:rounded-sm file:border-0 file:text-xs file:bg-orange-accent/10 file:text-orange-accent" />
              <!-- Preview -->
              <div v-if="photoPreview" class="mt-2">
                <img :src="photoPreview" alt="Aperçu" class="w-20 h-20 rounded-full object-cover ring-2 ring-orange-accent/40" />
              </div>
              <div v-else-if="editing?.photo?.url" class="mt-2">
                <img :src="editing.photo.url" alt="Photo actuelle" class="w-20 h-20 rounded-full object-cover ring-2 ring-orange-accent/20 opacity-60" />
                <p class="font-inter text-xs text-champagne/40 mt-1">Photo actuelle (sélectionner un fichier pour remplacer)</p>
              </div>
            </div>

            <p v-if="formError" class="font-inter text-xs text-red-400">{{ formError }}</p>

            <div class="flex gap-3 pt-2">
              <button type="button" @click="showModal = false" class="btn-secondary flex-1 text-sm">Annuler</button>
              <button type="submit" :disabled="saving" class="btn-primary flex-1 text-sm">
                {{ saving ? 'Enregistrement…' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Delete confirm -->
    <Teleport to="body">
      <div v-if="deleteTarget" class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" @click.self="deleteTarget = null">
        <div class="card w-full max-w-sm p-6 space-y-4 text-center">
          <p class="font-inter text-sm text-champagne">
            Supprimer <span class="text-white font-semibold">{{ deleteTarget.name }}</span> ?
          </p>
          <div class="flex gap-3">
            <button @click="deleteTarget = null" class="btn-secondary flex-1 text-sm">Annuler</button>
            <button @click="doDelete" class="flex-1 text-sm px-4 py-2 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors font-inter">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Plus, Pencil, Trash2 } from 'lucide-vue-next'
import { useTeamStore } from '../stores/team.js'

const store = useTeamStore()

const showModal    = ref(false)
const saving       = ref(false)
const editing      = ref(null)
const deleteTarget = ref(null)
const photoFile    = ref(null)
const photoPreview = ref(null)
const formError    = ref('')

const form = ref({ name: '', role: '', bio: '', specialtiesRaw: '', linkedin: '' })

onMounted(() => store.fetch())

function onPhotoChange(e) {
  const file = e.target.files[0]
  photoFile.value = file || null
  if (file) {
    const reader = new FileReader()
    reader.onload = (ev) => { photoPreview.value = ev.target.result }
    reader.readAsDataURL(file)
  } else {
    photoPreview.value = null
  }
}

function openModal(member = null) {
  editing.value     = member
  photoFile.value   = null
  photoPreview.value = null
  formError.value   = ''
  form.value = member
    ? { name: member.name, role: member.role, bio: member.bio || '', specialtiesRaw: (member.specialties || []).join(', '), linkedin: member.linkedin || '' }
    : { name: '', role: '', bio: '', specialtiesRaw: '', linkedin: '' }
  showModal.value = true
}

function confirmDelete(member) {
  deleteTarget.value = member
}

async function doDelete() {
  await store.remove(deleteTarget.value._id)
  deleteTarget.value = null
}

async function handleSubmit() {
  saving.value    = true
  formError.value = ''
  try {
    const fd = new FormData()
    fd.append('name', form.value.name)
    fd.append('role', form.value.role)
    if (form.value.bio) fd.append('bio', form.value.bio)
    const specialties = form.value.specialtiesRaw.split(',').map((s) => s.trim()).filter(Boolean)
    fd.append('specialties', JSON.stringify(specialties))
    if (form.value.linkedin) fd.append('linkedin', form.value.linkedin)
    if (photoFile.value) fd.append('photo', photoFile.value)

    if (editing.value) {
      await store.update(editing.value._id, fd)
    } else {
      await store.create(fd)
    }
    showModal.value = false
  } catch (e) {
    formError.value = e.message || 'Une erreur est survenue'
  } finally {
    saving.value = false
  }
}
</script>
