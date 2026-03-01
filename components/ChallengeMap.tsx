'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl, GeolocateControl, MapRef } from 'react-map-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { getSupabaseBrowser } from '@/lib/supabaseClient'
import VideoPlayer from './VideoPlayer'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { MapPin, Navigation, User, Trophy, Plus, Star } from 'lucide-react'

type Challenge = {
    id: string
    title: string
    description?: string
    latitude: number
    longitude: number
    difficulty: string
    weight: number
    time_limit: number
    clan_id: string | null
    user_id: string
    challenge_media?: { id: string; media_url: string }[]
}

type Friend = {
    id: string
    name: string
}

type ViewState = {
    latitude: number
    longitude: number
    zoom: number
}

// Coordenadas por defecto (Madrid) si falla todo
const DEFAULT_CENTER = {
    latitude: 40.416775,
    longitude: -3.703790,
    zoom: 12
}

export default function ChallengeMap() {
    const supabase = getSupabaseBrowser()
    const router = useRouter()
    const mapRef = useRef<MapRef>(null)
    const geolocateControlRef = useRef<mapboxgl.GeolocateControl>(null)

    const [challenges, setChallenges] = useState<Challenge[]>([])
    const [selected, setSelected] = useState<Challenge | null>(null)
    const [friends, setFriends] = useState<Friend[]>([])
    const [selectedFriendId, setSelectedFriendId] = useState<string>('')
    const [user, setUser] = useState<any>(null)
    const [mapLoaded, setMapLoaded] = useState(false)
    const [isLocating, setIsLocating] = useState(false)
    const [viewState, setViewState] = useState<ViewState>(DEFAULT_CENTER)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [newChallengeLocation, setNewChallengeLocation] = useState<{ lat: number; lng: number } | null>(null)

    // Check auth
    useEffect(() => {
        const checkUser = async () => {
            const { data } = await supabase.auth.getUser()
            setUser(data.user)
        }
        checkUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null)
        })

        return () => subscription.unsubscribe()
    }, []) // Removed supabase dependency to prevent infinite loop

    // Fetch friends
    useEffect(() => {
        if (!user) return

        const fetchFriends = async () => {
            const { data, error } = await supabase
                .from('friends')
                .select('friend_id, friend_name')

            if (error) {
                console.error('Error cargando amigos:', error)
                return
            }

            setFriends((data || []).map(f => ({
                id: f.friend_id,
                name: f.friend_name,
            })))
        }

        fetchFriends()
    }, [user]) // Removed supabase dependency

    // Fetch challenges
    const fetchChallenges = useCallback(async () => {
        const { data, error } = await supabase
            .from('challenges')
            .select(`
                id,
                title,
                description,
                latitude,
                longitude,
                difficulty,
                weight,
                time_limit,
                user_id,
                clan_id,
                profiles(username, avatar_url),
                clans(avatar_url),
                challenge_media(id, media_url)
            `)

        if (error) {
            console.error('Error fetching challenges:', error)
            toast.error('Error al cargar retos. Revisa la consola.')
            return
        }

        let filteredData = (data as any[]) || []
        if (selectedFriendId) {
            filteredData = filteredData.filter(ch => ch.user_id === selectedFriendId)
        }

        setChallenges(filteredData)
    }, [selectedFriendId]) // Simplified dependencies

    useEffect(() => {
        fetchChallenges()
    }, [fetchChallenges])

    // Auto-locate on map load
    const handleMapLoad = useCallback(() => {
        setMapLoaded(true)
        console.log('✓ Mapa cargado')

        // Trigger geolocation automatically
        if (geolocateControlRef.current) {
            setIsLocating(true)
            geolocateControlRef.current.trigger()
        }
    }, [])

    const handleGeolocate = useCallback((e: any) => {
        setIsLocating(false)
        console.log('✓ Geolocalización obtenida:', e.coords.latitude, e.coords.longitude)

        // Solo centramos automáticamente si es la primera vez (para no interrumpir al usuario)
        if (viewState.latitude === DEFAULT_CENTER.latitude) {
            setViewState(prev => ({
                ...prev,
                latitude: e.coords.latitude,
                longitude: e.coords.longitude,
                zoom: 14
            }))
        }
    }, [viewState.latitude])

    const handleGeolocateError = useCallback((e: any) => {
        setIsLocating(false)
        console.error('Error en GeolocateControl:', e)
        toast.error('No se pudo obtener tu ubicación actual. Verifica los permisos de tu navegador.')
    }, [])

    const handleMapClick = (event: any) => {
        if (!user) {
            toast.info('Debes iniciar sesión para crear un reto')
            router.push('/login')
            return
        }

        const { lngLat } = event
        setNewChallengeLocation({ lat: lngLat.lat, lng: lngLat.lng })
        setShowCreateModal(true)
    }

    const handleChallengeClick = (challenge: Challenge) => {
        if (!user) {
            toast.info('Inicia sesión para ver los detalles')
            router.push('/login')
            return
        }
        setSelected(challenge)
    }

    const handleCreateChallenge = () => {
        if (!newChallengeLocation) return
        router.push(`/challenges/create?lat=${newChallengeLocation.lat}&lng=${newChallengeLocation.lng}`)
    }

    return (
        <div className="relative w-full h-[calc(100vh-80px)] bg-gray-100">
            <style jsx global>{`
                .mapboxgl-popup-close-button {
                    font-size: 24px !important;
                    padding: 8px 12px !important;
                    color: #000 !important;
                    background: #fff !important;
                    border-radius: 50% !important;
                    top: 10px !important;
                    right: 10px !important;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important;
                    border: 1px solid #eee !important;
                    z-index: 100 !important;
                    width: 40px !important;
                    height: 40px !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    transition: all 0.2s !important;
                }
                .mapboxgl-popup-close-button:hover {
                    background: #f8f8f8 !important;
                    transform: scale(1.1) !important;
                }
                .mapboxgl-popup-content {
                    padding: 0 !important;
                    border-radius: 24px !important;
                    overflow: hidden !important;
                }
            `}</style>

            {/* Overlay de carga si se está localizando */}
            {isLocating && (
                <div className="absolute inset-0 z-30 bg-white/50 backdrop-blur-sm flex items-center justify-center">
                    <div className="bg-white p-4 rounded-xl shadow-xl flex items-center gap-3">
                        <Navigation className="w-5 h-5 text-blue-500 animate-pulse" />
                        <span className="font-medium">Localizando tu posición...</span>
                    </div>
                </div>
            )}

            {/* Filtros y controles UI */}
            <div className="absolute top-4 left-4 right-4 z-10 flex flex-col md:flex-row gap-2 pointer-events-none">
                {user && (
                    <div className="flex flex-wrap gap-2 pointer-events-auto">
                        <select
                            value={selectedFriendId}
                            onChange={e => setSelectedFriendId(e.target.value)}
                            className="bg-white/90 backdrop-blur shadow-lg rounded-full px-4 py-2 text-sm font-medium border-none focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="">🏆 Todos los retos</option>
                            {friends.map(f => (
                                <option key={f.id} value={f.id}>
                                    👤 Retos de {f.name}
                                </option>
                            ))}
                        </select>

                        <div className="bg-white/90 backdrop-blur shadow-lg rounded-full px-4 py-2 text-sm font-medium flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-gray-700">Toca para crear un reto</span>
                        </div>
                    </div>
                )}

                {!user && (
                    <div className="bg-white/90 backdrop-blur shadow-lg rounded-full px-4 py-2 text-sm font-medium pointer-events-auto">
                        🔑 Inicia sesión para participar
                    </div>
                )}
            </div>

            {/* Mapa principal */}
            <Map
                {...viewState}
                onMove={evt => setViewState(evt.viewState)}
                onLoad={handleMapLoad}
                ref={mapRef}
                mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                mapStyle="mapbox://styles/mapbox/dark-v11"
                onClick={handleMapClick}
                style={{ width: '100%', height: '100%' }}
                reuseMaps
            >
                <NavigationControl position="bottom-right" showCompass={false} />

                <GeolocateControl
                    ref={geolocateControlRef}
                    position="bottom-right"
                    positionOptions={{ enableHighAccuracy: true }}
                    trackUserLocation={true}
                    showUserHeading={true}
                    showUserLocation={true}
                    onGeolocate={handleGeolocate}
                    onError={handleGeolocateError}
                />

                {/* Marcadores de retos */}
                {challenges.map((ch: any) => (
                    <Marker
                        key={ch.id}
                        latitude={ch.latitude}
                        longitude={ch.longitude}
                        anchor="bottom"
                    >
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                handleChallengeClick(ch)
                            }}
                            className="group relative flex flex-col items-center"
                        >
                            <div className="absolute -top-10 bg-black/80 backdrop-blur text-white px-3 py-1.5 rounded-xl shadow-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 whitespace-nowrap z-50">
                                {ch.title}
                            </div>

                            <div className="relative">
                                <div className="bg-blue-600 w-12 h-12 rounded-[1.2rem] border-4 border-white shadow-2xl group-hover:bg-blue-500 group-hover:scale-110 transition-all flex items-center justify-center overflow-hidden">
                                    {ch.profiles?.avatar_url ? (
                                        <img src={ch.profiles.avatar_url} className="w-full h-full object-cover" alt="Avatar" />
                                    ) : (ch as any).clans?.avatar_url ? (
                                        <img src={(ch as any).clans.avatar_url} className="w-full h-full object-cover" alt="Clan" />
                                    ) : (
                                        <Trophy className="w-5 h-5 text-white" />
                                    )}
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-yellow-500 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center shadow-lg">
                                    <Star className="w-3 h-3 text-black fill-black" />
                                </div>
                            </div>
                            <div className="w-1.5 h-3 bg-white shadow-xl translate-y-[-2px] rounded-full" />
                        </button>
                    </Marker>
                ))}

                {/* Marcador de pre-creación */}
                {newChallengeLocation && (
                    <Marker
                        latitude={newChallengeLocation.lat}
                        longitude={newChallengeLocation.lng}
                        anchor="bottom"
                    >
                        <div className="relative flex flex-col items-center animate-bounce">
                            <div className="bg-green-500 p-2 rounded-full border-2 border-white shadow-xl">
                                <Plus className="w-5 h-5 text-white" />
                            </div>
                            <div className="w-1 h-2 bg-white" />
                        </div>
                    </Marker>
                )}

                {/* Popup de detalles */}
                {selected && (
                    <Popup
                        latitude={selected.latitude}
                        longitude={selected.longitude}
                        onClose={() => setSelected(null)}
                        closeOnClick={false}
                        className="rounded-xl overflow-hidden shadow-2xl"
                        maxWidth="300px"
                    >
                        <div className="p-4 bg-white">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-100 shadow-sm">
                                    {(selected as any).profiles?.avatar_url ? (
                                        <img src={(selected as any).profiles.avatar_url} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-4 h-4 text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-black text-gray-900 uppercase italic text-xs leading-tight">{(selected as any).title}</h3>
                                    <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest">
                                        by @{(selected as any).profiles?.username || 'atleta'}
                                    </p>
                                </div>
                            </div>

                            {selected.description && (
                                <p className="text-[10px] text-gray-500 mb-4 font-medium leading-relaxed bg-gray-50 p-2 rounded-lg border border-gray-100">
                                    "{selected.description}"
                                </p>
                            )}

                            <div className="space-y-2 text-sm mb-4">
                                <div className="flex justify-between items-center bg-gray-50 p-2 rounded-xl">
                                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Dificultad</span>
                                    <span className="font-semibold text-orange-600 text-[10px]">
                                        {"⭐".repeat(parseInt(selected.difficulty) || 1)}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center bg-gray-50 p-2 rounded-xl">
                                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Carga / TC</span>
                                    <span className="font-bold text-[10px] text-gray-700">{selected.weight}kg / {selected.time_limit}s</span>
                                </div>
                            </div>

                            {selected.challenge_media?.[0] && (
                                <div className="rounded-2xl overflow-hidden mb-4 aspect-video bg-black shadow-inner border border-black/10">
                                    <VideoPlayer mediaPath={selected.challenge_media[0].media_url} />
                                </div>
                            )}

                            <button
                                onClick={() => router.push(`/challenges/${selected.id}`)}
                                className="w-full bg-black text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition-all shadow-lg active:scale-95"
                            >
                                Ver Reto Completo
                            </button>
                        </div>
                    </Popup>
                )}
            </Map>

            {/* Modal de confirmación para crear reto */}
            {showCreateModal && newChallengeLocation && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[4px] flex items-center justify-center z-50 p-6">
                    <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex flex-col items-center text-center gap-4 mb-8">
                            <div className="bg-blue-600 p-4 rounded-3xl text-white shadow-xl shadow-blue-200">
                                <Navigation className="w-8 h-8" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 uppercase italic tracking-tighter">¿Lanzar reto aquí?</h2>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Ubicación marcada en el mapa</p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleCreateChallenge}
                                className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 active:scale-95"
                            >
                                Sí, continuar
                            </button>
                            <button
                                onClick={() => {
                                    setShowCreateModal(false)
                                    setNewChallengeLocation(null)
                                }}
                                className="w-full bg-gray-100 text-gray-500 py-5 rounded-2xl font-black uppercase italic tracking-widest hover:bg-gray-200 transition-all active:scale-95"
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

