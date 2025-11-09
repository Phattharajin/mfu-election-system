// store/modules/members.js
import api from '@/service/api'

export default {
    namespaced: true,
    state: {
        candidates: [],
        staff: []
    },
    mutations: {
        SET_CANDIDATES(state, data) {
            state.candidates = data
        },
        SET_STAFF(state, data) {
            state.staff = data
        }
    },
    actions: {
        async fetchCandidates({ commit }) {
            const res = await api.candidate('getCandidates')
            const candidates = res?.data?.data || []
            commit('SET_CANDIDATES', candidates)
        },
        async fetchStaff({ commit }) {
            const res = await api.members('get')
            const staff = res?.data?.data || []
            commit('SET_STAFF', staff)
        },
        async deleteStaff(_, id) {
            return api.roles('delete', { id })
        },
        async updateRole(_, payload) {
            return api.roles('put', payload)
        }
    },
    getters: {
        allCandidates: (state) => state.candidates,
        allStaff: (state) => state.staff
    }
}
