'use client'

import { useState, useEffect, useRef, useCallback } from "react";
import { createSupabaseBrowser } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Map, { Marker, NavigationControl } from "react-map-gl";
import { Loader2, Shield, MapPin, Image as ImageIcon, Navigation } from "lucide-react";
import { toast } from "sonner";
import 'mapbox-gl/dist/mapbox-gl.css';

export default function NewClanPage() {
    const router = useRouter();
    const supabase = createSupabaseBrowser();
    const mapRef = useRef<any>(null);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [locating, setLocating] = useState(false);
    const [coords, setCoords] = useState({ latitude: 0, longitude: 0 });

    const detectLocation = useCallback(() => {
        if (!('geolocation' in navigator)) {
            toast.error('Tu navegador no soporta geolocalización');
            return;
        }

        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setCoords({ latitude, longitude });
                setLocating(false);
                toast.success('Ubicación detectada');
                if (mapRef.current) {
                    mapRef.current.flyTo({ center: [longitude, latitude], zoom: 15, duration: 2000 });
                }
            },
            (err) => {
                console.error(err);
                setLocating(false);
                toast.error('No se pudo detectar la ubicación automáticamente');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }, []);

    useEffect(() => {
        detectLocation();
    }, [detectLocation]);

    const handleSubmit = async () => {
        if (!name.trim()) return toast.error("El nombre del clan es obligatorio");
        if (!coords.latitude || !coords.longitude) return toast.error("Selecciona la ubicación en el mapa");

        setIsUploading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Debes iniciar sesión");

            let avatar_url = null;
            if (avatarFile) {
                const ext = avatarFile.name.split('.').pop();
                const fileName = `clans/${user.id}-${Date.now()}.${ext || 'jpg'}`;

                const { error: uploadError } = await supabase.storage
                    .from('clan-avatars')
                    .upload(fileName, avatarFile);

                if (uploadError) throw uploadError;

                const { data: publicUrl } = supabase.storage
                    .from('clan-avatars')
                    .getPublicUrl(fileName);
                avatar_url = publicUrl.publicUrl;
            }

            const { error: insertError } = await supabase.from('clans').insert({
                name,
                description,
                avatar_url,
                latitude: coords.latitude,
                longitude: coords.longitude,
                user_id: user.id
            });

            if (insertError) throw insertError;

            toast.success("¡Clan creado con éxito!");
            router.push('/clans');
        } catch (error: any) {
            toast.error(error.message || "Error al crear el clan");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <div className="p-6 max-w-xl mx-auto space-y-6">
                <header className="flex items-center gap-4 mb-8">
                    <button onClick={() => router.back()} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    </button>
                    <h1 className="text-3xl font-black text-gray-900 uppercase italic tracking-tighter">Fundar Clan</h1>
                </header>

                {/* Información Básica */}
                <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                    <div className="space-y-2">
                        <label className="flex items-center gap-2 font-bold text-gray-800">
                            <Shield className="w-5 h-5 text-blue-600" /> Nombre del Clan
                        </label>
                        <input
                            placeholder="Ej: Los Titanes de Madrid"
                            className="w-full bg-gray-50 border-none rounded-2xl p-4 text-lg font-bold placeholder:text-gray-300 focus:ring-2 focus:ring-blue-500"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="font-bold text-gray-800 block">Descripción</label>
                        <textarea
                            placeholder="Contanos sobre tu clan..."
                            className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm h-32 focus:ring-2 focus:ring-blue-500"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>
                </section>

                {/* Avatar */}
                <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                    <label className="flex items-center gap-2 font-bold text-gray-800">
                        <ImageIcon className="w-5 h-5 text-purple-600" /> Escudo del Clan
                    </label>
                    <div className="relative h-40 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group group">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={e => setAvatarFile(e.target.files?.[0] || null)}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        {avatarFile ? (
                            <div className="text-center p-4">
                                <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-2 overflow-hidden border-2 border-white shadow-md">
                                    <img src={URL.createObjectURL(avatarFile)} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                                <p className="text-xs font-bold text-green-600 truncate max-w-[200px]">{avatarFile.name}</p>
                            </div>
                        ) : (
                            <>
                                <div className="p-3 bg-white rounded-full shadow-sm text-gray-400 group-hover:scale-110 transition-transform">
                                    <Plus className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wider">Subir Escudo</span>
                            </>
                        )}
                    </div>
                </section>

                {/* Ubicación */}
                <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-red-500" />
                            <h2 className="font-bold text-gray-800">Base del Clan</h2>
                        </div>
                        <button
                            onClick={detectLocation}
                            disabled={locating}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 disabled:opacity-50 flex items-center gap-1"
                        >
                            {locating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
                            Detectar
                        </button>
                    </div>

                    <div className="w-full h-64 rounded-3xl overflow-hidden relative border border-gray-100 shadow-inner">
                        <Map
                            ref={mapRef}
                            mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                            initialViewState={{
                                latitude: coords.latitude || 40.4168,
                                longitude: coords.longitude || -3.7038,
                                zoom: 13
                            }}
                            mapStyle="mapbox://styles/mapbox/light-v11"
                            onClick={(e) => setCoords({ latitude: e.lngLat.lat, longitude: e.lngLat.lng })}
                            style={{ width: "100%", height: "100%" }}
                        >
                            <NavigationControl position="top-right" showCompass={false} />
                            {coords.latitude !== 0 && (
                                <Marker latitude={coords.latitude} longitude={coords.longitude} anchor="bottom">
                                    <div className="bg-blue-600 p-2 rounded-full border-2 border-white shadow-xl animate-bounce">
                                        <Shield className="w-4 h-4 text-white" />
                                    </div>
                                </Marker>
                            )}
                        </Map>
                        <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur px-3 py-2 rounded-xl border border-white shadow-lg text-[10px] font-mono text-gray-600 flex justify-between items-center pointer-events-none">
                            <span>{coords.latitude ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : "Toca el mapa para situar la base"}</span>
                            <span className={coords.latitude ? "text-green-600 font-bold" : "text-orange-500 font-bold"}>
                                {coords.latitude ? "UBICACIÓN LISTA" : "REQUERIDO"}
                            </span>
                        </div>
                    </div>
                </section>

                <div className="pt-4">
                    <button
                        onClick={handleSubmit}
                        disabled={isUploading}
                        className="w-full bg-black text-white p-5 rounded-3xl font-black text-xl uppercase italic tracking-tighter shadow-xl shadow-gray-200 hover:bg-gray-900 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {isUploading && <Loader2 className="w-6 h-6 animate-spin" />}
                        {isUploading ? 'Fundando...' : 'Fundar Clan'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function Plus({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M5 12h14" />
            <path d="M12 5v14" />
        </svg>
    )
}
