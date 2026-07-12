import request from './api';

export async function getDoctors() {
    const json = await request('/doctors');
    // Map backend data format to match UI expected format
    return (json.data || []).map(doc => ({
      ...doc,
      id: doc.ID,
      name: doc.user?.name ? (doc.user.name.toLowerCase().startsWith('dr') ? doc.user.name : `Dr. ${doc.user.name}`) : 'Unknown Doctor',
      specialty: doc.specialization || 'General',
      price: `Rp ${(doc.consultation_fee || 0).toLocaleString('id-ID')}`,
      rating: doc.rating || (Math.random() * (5 - 4.2) + 4.2).toFixed(1), // Dummy rating
      reviews: doc.reviews || Math.floor(Math.random() * 200) + 10, // Dummy reviews
      avatar: doc.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.user?.name || 'Doctor')}&background=14b8a6&color=fff`,
      location: doc.location || 'Online / Telemedicine',
      duration: doc.duration || '30 mins',
      experience: doc.experience || `${Math.floor(Math.random() * 10) + 2} Years`,
      patients: doc.patients || `${Math.floor(Math.random() * 900) + 100}+`,
      about: doc.bio || 'Experienced medical professional dedicated to providing the best care for patients.',
      available: doc.is_available ?? true,
      wallet_address: doc.wallet_address || '0x0000000000000000000000000000000000000000'
    }));
}

export async function getDoctorDetail(id) {
    const json = await request(`/doctors/${id}`);
    if (!json.data) return null;
    const doc = json.data;
    return {
      ...doc,
      id: doc.ID,
      name: doc.user?.name ? (doc.user.name.toLowerCase().startsWith('dr') ? doc.user.name : `Dr. ${doc.user.name}`) : 'Unknown Doctor',
      specialty: doc.specialization || 'General',
      price: `Rp ${(doc.consultation_fee || 0).toLocaleString('id-ID')}`,
      rating: doc.rating || (Math.random() * (5 - 4.2) + 4.2).toFixed(1),
      reviews: doc.reviews || Math.floor(Math.random() * 200) + 10,
      avatar: doc.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.user?.name || 'Doctor')}&background=14b8a6&color=fff`,
      location: doc.location || 'Online / Telemedicine',
      duration: doc.duration || '30 mins',
      experience: doc.experience || `${Math.floor(Math.random() * 10) + 2} Years`,
      patients: doc.patients || `${Math.floor(Math.random() * 900) + 100}+`,
      about: doc.bio || 'Experienced medical professional dedicated to providing the best care for patients.',
      available: doc.is_available ?? true,
      wallet_address: doc.wallet_address || '0x0000000000000000000000000000000000000000'
    };
}

export async function getDoctorSchedule(id) {
    try {
      const json = await request(`/doctors/${id}/schedule`);
      if (json && json.data && json.data.dates && json.data.dates.length > 0) {
        return json.data;
      }
    } catch (e) {
      console.warn('API Schedule failed, using mock schedule');
    }
    
    // Fallback Mock Schedule
    const today = new Date();
    const dates = [];
    for(let i=1; i<=7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        dates.push({
            day: d.getDate().toString(),
            date: d.toLocaleDateString('en-US', { weekday: 'short' }),
            fullDate: d.toISOString()
        });
    }
    return {
        dates,
        timeSlots: [
            { time: '09:00', available: true },
            { time: '10:30', available: true },
            { time: '13:00', available: false },
            { time: '15:00', available: true },
            { time: '16:30', available: true }
        ]
    };
}
