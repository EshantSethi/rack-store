export type Address = {
  id: string
  label: string
  name: string
  phone: string
  line: string
  city: string
  pincode: string
}

export const savedAddresses: Address[] = [
  {
    id: 'a1', label: 'Home', name: 'Eshant Sethi', phone: '9876543210',
    line: 'Flat 4B, Palm Grove Apartments, 12th Main, Indiranagar',
    city: 'Bengaluru', pincode: '560038',
  },
  {
    id: 'a2', label: 'Work', name: 'Eshant Sethi', phone: '9876543210',
    line: '3rd Floor, Prestige Tech Park, Outer Ring Road, Marathahalli',
    city: 'Bengaluru', pincode: '560103',
  },
]
