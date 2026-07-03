import { useState } from 'react';
import { iniciarSesion, registrarUsuario } from '../api';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false); // Alternar entre Login y Registro
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await registrarUsuario(email, password);
        alert('Usuario registrado con éxito. Ahora puedes iniciar sesión.');
        setIsRegister(false);
      } else {
        const data = await iniciarSesion(email, password);
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error en el proceso');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-menta-pastel p-4 flex flex-col items-center justify-center font-sans">
      
      {/* Mini Encabezado de Marca dentro del Login */}
      <header className="w-full max-w-md mb-6 text-center">
        <h1 className="text-4xl font-black text-morado tracking-tight drop-shadow-sm uppercase">
          Agenda ADSO
        </h1>
        <p className="text-xs font-bold text-gray-600 mt-1">
          Ficha 3314811 • Control de Acceso
        </p>
      </header>

      {/* Tarjeta del Formulario Estilizada */}
      <div className="w-full max-w-md bg-white p-6 rounded-2xl shadow-md border border-gray-100 transition-all">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
          {isRegister ? '🔑 Crear Cuenta' : '🔐 Iniciar Sesión'}
        </h2>
        
        {/* Banner de Alerta de Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-red-700 font-semibold text-xs text-center mb-4 animate-pulse">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Correo Electrónico
            </label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="ejemplo@correo.com"
              required 
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-morado text-gray-800 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">
              Contraseña
            </label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              required 
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-morado text-gray-800 transition-all"
            />
          </div>

          {/* Botón de Envío Interactiva */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full mt-2 bg-morado hover:bg-opacity-90 text-white font-bold text-sm py-3 rounded-xl shadow-sm border border-transparent active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Procesando conexión...' : isRegister ? 'Registrarse en la Agenda' : 'Ingresar a la Agenda'}
          </button>
        </form>

        {/* Enlace de Alternancia */}
        <div className="text-center mt-5 border-t border-gray-100 pt-4">
          <button 
            onClick={() => { setIsRegister(!isRegister); setError(''); }} 
            className="bg-transparent text-purple-700 font-bold text-xs hover:underline transition-all cursor-pointer"
          >
            {isRegister ? '¿Ya tienes cuenta? Inicia Sesión aquí' : '¿No tienes cuenta? Regístrate aquí'}
          </button>
        </div>
      </div>

    </div>
  );
}