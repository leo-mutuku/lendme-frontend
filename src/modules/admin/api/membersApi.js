import client from '@/services'

/** Admin: members and identity (KYC) verification. /api/v1/admin/members */
export default {
  /** One page of members. status: 'KYC_PENDING' | 'VERIFIED' | 'EMAIL_NOT_VERIFIED' | 'DISABLED' | undefined (all). */
  async list({ status, search, page = 0, size = 20 }) {
    return (await client.get('/admin/members', { params: { status, search: search || undefined, page, size } })).data
  },

  /** { KYC_PENDING: 3, VERIFIED: 10, ... } */
  async counts() {
    return (await client.get('/admin/members/counts')).data
  },

  async verify(id) {
    return (await client.post(`/admin/members/${id}/verify`)).data
  },
}
