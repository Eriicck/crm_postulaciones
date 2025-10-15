import React, { useState, useMemo, useEffect } from 'react';
import { Menu, X, Users, Briefcase, FileText, CheckCircle, Clock, Trash2, TrendingUp, ChevronDown, List, Mail, Phone, Calendar, Video, Edit, Clock10 } from 'lucide-react';

// --- CONFIGURACIÓN Y DATOS INICIALES ---

// Colores profesionales basados en una paleta de logística (Azul profundo, carbón y acentos neutros)
const STATUS_COLORS = {
  'Postulado': 'bg-gray-100 text-gray-700 ring-gray-600/20',
  'En Revisión': 'bg-blue-100 text-blue-700 ring-blue-600/20',
  'Entrevista Pendiente': 'bg-yellow-100 text-yellow-700 ring-yellow-600/20', // Nuevo estado
  'Entrevista Realizada': 'bg-purple-100 text-purple-700 ring-purple-600/20', // Nuevo estado
  'Asignación': 'bg-green-100 text-green-700 ring-green-600/20',
  'Descartado': 'bg-red-100 text-red-700 ring-red-600/20',
};

const STATUS_OPTIONS = Object.keys(STATUS_COLORS);

// Datos de postulantes simulados para SPF Logistics
const initialApplications = [
  { id: 1, name: "Ana Torres", position: "Delivery Driver", status: "Entrevista Pendiente", experience: 3, license: "Clase B", phone: "555-1234", email: "ana.torres@mail.com", appliedDate: "2025-09-15", notes: "Experiencia previa con Amazon. Excelente historial de manejo.", interviewDate: "2025-10-18T10:00" },
  { id: 2, name: "Javier Ruiz", position: "Warehouse Associate", status: "En Revisión", experience: 5, license: "N/A", phone: "555-5678", email: "javier.ruiz@mail.com", appliedDate: "2025-09-18", notes: "Certificación en manejo de montacargas.", interviewDate: null },
  { id: 3, name: "Carlos Soto", position: "Delivery Driver", status: "Postulado", experience: 1, license: "Clase C", phone: "555-9012", email: "carlos.soto@mail.com", appliedDate: "2025-09-20", notes: "Recién llegado al área, muy motivado.", interviewDate: null },
  { id: 4, name: "María López", position: "Logistics Coordinator", status: "Asignación", experience: 8, license: "Clase B", phone: "555-3456", email: "maria.lopez@mail.com", appliedDate: "2025-09-10", notes: "Liderazgo comprobado en operaciones de última milla.", interviewDate: null },
  { id: 5, name: "Pedro Gil", position: "Delivery Driver", status: "Descartado", experience: 2, license: "Clase B", phone: "555-7890", email: "pedro.gil@mail.com", appliedDate: "2025-09-22", notes: "Falta de documentación de antecedentes completa.", interviewDate: null },
  { id: 6, name: "Elena Ramos", position: "Warehouse Associate", status: "Entrevista Realizada", experience: 4, license: "N/A", phone: "555-1122", email: "elena.ramos@mail.com", appliedDate: "2025-09-25", notes: "Bilingüe. Busca turno nocturno.", interviewDate: "2025-10-14T15:30" },
];

// Nombres de los filtros de navegación
const FILTER_NAMES = {
  'Todas': (metrics) => metrics.total,
  'Activos': (metrics) => metrics.active,
  'Entrevista': (metrics) => metrics.interviewTotal,
  'Asignación': (metrics) => metrics.hired,
  'Descartado': (metrics) => metrics.byStatus['Descartado'] || 0,
};

/**
 * Hook personalizado para manejar el estado de la aplicación
 * y los filtros/métricas.
 */
const useApplicationState = (initialData) => {
  const [applications, setApplications] = useState(initialData);
  const [filter, setFilter] = useState('Dashboard'); // Filtro de navegación inicial
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [modal, setModal] = useState({ isOpen: false, data: null, type: 'detail' }); // 'detail' o 'interview'

  // Lógica de filtrado
  const filteredApplications = useMemo(() => {
    switch (filter) {
      case 'Activos': // A medio plazo (En Revisión + Entrevista Pendiente + Entrevista Realizada)
        return applications.filter(app => ['En Revisión', 'Entrevista Pendiente', 'Entrevista Realizada'].includes(app.status));
      case 'Entrevista': // Incluye Pendiente y Realizada para tener control total
        return applications.filter(app => app.status.startsWith('Entrevista'));
      case 'Asignación':
        return applications.filter(app => app.status === 'Asignación');
      case 'Descartado':
        return applications.filter(app => app.status === 'Descartado');
      case 'Todas':
      default: // Todas las postulaciones
        return applications;
    }
  }, [applications, filter]);

  // Cálculo de métricas
  const metrics = useMemo(() => {
    const total = applications.length;
    const byStatus = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    const interviewTotal = (byStatus['Entrevista Pendiente'] || 0) + (byStatus['Entrevista Realizada'] || 0);
    const active = (byStatus['En Revisión'] || 0) + interviewTotal;
    
    return {
      total,
      active,
      interviewTotal,
      interviewPending: byStatus['Entrevista Pendiente'] || 0,
      hired: byStatus['Asignación'] || 0,
      byStatus,
    };
  }, [applications]);

  // Funciones de gestión
  const updateStatus = (id, newStatus, extraData = {}) => {
    setApplications(prevApps => prevApps.map(app => 
      app.id === id 
        ? { ...app, status: newStatus, ...extraData } 
        : app
    ));
    // Actualizar el modal si está abierto para reflejar el cambio
    if (modal.isOpen && modal.data?.id === id) {
      setModal(prev => ({ ...prev, data: { ...prev.data, status: newStatus, ...extraData } }));
    }
  };

  const openModal = (application, type = 'detail') => {
    setModal({ isOpen: true, data: application, type });
  };

  const closeModal = () => {
    setModal({ isOpen: false, data: null, type: 'detail' });
  };

  return {
    applications: filteredApplications,
    metrics,
    filter,
    setFilter,
    isSidebarOpen,
    setIsSidebarOpen,
    modal,
    openModal,
    closeModal,
    updateStatus,
  };
};

// --- COMPONENTES UI ---

/**
 * 1. Componente para las tarjetas de Métricas (Dashboard). Ahora son interactivos.
 */
const MetricCard = ({ icon: Icon, title, value, color, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white p-6 shadow-lg rounded-xl flex items-center justify-between transition duration-300 hover:shadow-xl border border-gray-100 hover:ring-2 hover:ring-blue-500 w-full text-left"
  >
    <div className="flex flex-col">
      <p className="text-sm font-medium text-gray-500 uppercase">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
    <div className={`p-3 rounded-full ${color} flex-shrink-0`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </button>
);

/**
 * 2. Componente de la Barra de Navegación Lateral (Sidebar).
 */
const Sidebar = ({ filter, setFilter, isSidebarOpen, setIsSidebarOpen, metrics }) => {
  const NavItem = ({ name, icon: Icon, currentFilter, countGetter }) => (
    <button
      onClick={() => {
        setFilter(name);
        setIsSidebarOpen(false); // Cierra en móvil al seleccionar
      }}
      className={`flex items-center w-full p-3 rounded-xl text-left transition-colors duration-200 group ${
        currentFilter === name
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
          : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
      }`}
    >
      <Icon className={`w-5 h-5 mr-3 ${currentFilter === name ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
      <span className="flex-grow font-semibold">{name}</span>
      {name !== 'Dashboard' && (
        <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${currentFilter === name ? 'bg-white text-blue-600' : 'bg-gray-200 text-gray-700'}`}>
          {countGetter(metrics)}
        </span>
      )}
    </button>
  );

  return (
    <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out bg-white w-64 z-40 lg:relative lg:translate-x-0 lg:shadow-none shadow-xl border-r border-gray-200`}>
      <div className="flex justify-between items-center p-6 border-b border-gray-100">
        <h1 className="text-xl font-extrabold text-gray-900 flex items-center">
          <Briefcase className="w-6 h-6 mr-2 text-blue-600" /> SPF <span className="text-blue-600">Recruit</span>
        </h1>
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="p-4 space-y-2">
        <NavItem name="Dashboard" icon={TrendingUp} currentFilter={filter} countGetter={() => ''} />
        <h2 className="text-xs font-semibold uppercase text-gray-400 pt-4 px-3">Flujo de Candidatos</h2>
        {Object.entries(FILTER_NAMES).map(([name, countGetter]) => (
          <NavItem 
            key={name}
            name={name}
            icon={name === 'Todas' ? Users : name === 'Activos' ? Clock : name === 'Entrevista' ? Calendar : name === 'Asignación' ? CheckCircle : Trash2}
            currentFilter={filter}
            countGetter={countGetter}
          />
        ))}
      </nav>

      <div className="absolute bottom-0 p-4 w-full border-t border-gray-100">
         <p className="text-xs text-gray-500 text-center">SPF Logistics App Manager</p>
      </div>
    </div>
  );
};

/**
 * 3. Componente Modal para Programar Entrevista.
 */
const InterviewModal = ({ app, updateStatus, closeModal }) => {
    const [dateTime, setDateTime] = useState(app.interviewDate || '');
    const [platform, setPlatform] = useState('Google Meet');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!dateTime) return;

        updateStatus(app.id, 'Entrevista Pendiente', { 
            interviewDate: dateTime,
            interviewPlatform: platform,
        });
        closeModal();
    };

    return (
        <div 
          className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
          onClick={closeModal}
        >
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-lg transform transition-all duration-300 scale-100"
                onClick={e => e.stopPropagation()}
            >
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-900 flex items-center"><Calendar className="w-5 h-5 mr-2 text-blue-600" /> Programar Entrevista: {app.name}</h3>
                        <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"><X className="w-6 h-6" /></button>
                    </div>

                    <div className="p-6 space-y-5">
                        <p className="text-sm text-gray-600">Confirma la fecha y hora de la entrevista para notificar al candidato.</p>
                        
                        <div>
                            <label htmlFor="interview-datetime" className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora</label>
                            <input
                                id="interview-datetime"
                                type="datetime-local"
                                value={dateTime}
                                onChange={(e) => setDateTime(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="interview-platform" className="block text-sm font-medium text-gray-700 mb-1">Plataforma (Ej: Videollamada)</label>
                            <select
                                id="interview-platform"
                                value={platform}
                                onChange={(e) => setPlatform(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option>Google Meet</option>
                                <option>Zoom</option>
                                <option>Presencial</option>
                            </select>
                        </div>
                    </div>

                    <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3 rounded-b-xl">
                        <button type="button" onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">Cancelar</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold">
                            Programar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * 4. Componente Modal de Detalles y Gestión.
 */
const DetailModal = ({ modal, closeModal, updateStatus, openInterviewModal }) => {
  if (!modal.isOpen || !modal.data) return null;

  const app = modal.data;
  const statusClasses = STATUS_COLORS[app.status] || STATUS_COLORS['Postulado'];

  const handleStatusChange = (e) => {
    updateStatus(app.id, e.target.value);
  };
  
  const handleInterviewOutcome = (outcomeStatus) => {
      // Registrar el resultado y cambiar el estado
      updateStatus(app.id, outcomeStatus, { 
          interviewOutcome: outcomeStatus === 'Asignación' ? 'Avanza' : 'Descartado', 
          status: outcomeStatus // Mantiene la lógica del cambio de estado principal
      });
      closeModal();
  };

  const interviewScheduled = app.status === 'Entrevista Pendiente' || app.status === 'Entrevista Realizada';

  return (
    <div 
      className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
      onClick={closeModal} // Clic afuera cierra el modal
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100"
        onClick={e => e.stopPropagation()} // Evita cerrar al hacer clic dentro
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-start">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{app.name}</h3>
            <p className="text-md text-blue-600 font-semibold">{app.position}</p>
          </div>
          <button onClick={closeModal} className="text-gray-400 hover:text-gray-700 p-1 rounded-full transition-colors hover:bg-gray-100">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Sección de Status y Acción - Flujo general */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center mb-4 sm:mb-0">
              <span className="text-sm font-medium text-gray-500 mr-3">ESTADO ACTUAL:</span>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${statusClasses}`}>
                {app.status}
              </span>
            </div>
            
            {/* Selector de Estado general */}
            <div className="relative">
              <select
                value={app.status}
                onChange={handleStatusChange}
                className="block appearance-none w-full bg-white border border-gray-300 text-gray-700 py-2 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium cursor-pointer"
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
          
          {/* Bloque de Gestión de Entrevista */}
          <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 pt-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" /> Gestión de Entrevista
          </h4>
          
          <div className="space-y-3">
              {/* Si hay entrevista programada */}
              {interviewScheduled && (
                  <div className={`p-4 rounded-lg border ${app.status === 'Entrevista Pendiente' ? 'border-yellow-400 bg-yellow-50' : 'border-purple-400 bg-purple-50'}`}>
                      <p className="text-sm font-semibold text-gray-700 flex items-center">
                          <Clock10 className="w-4 h-4 mr-2" />
                          {app.status === 'Entrevista Pendiente' ? 'Entrevista Programada:' : 'Entrevista Registrada:'}
                      </p>
                      <p className="text-base font-bold mt-1 ml-6 text-gray-900">
                        {app.interviewDate ? new Date(app.interviewDate).toLocaleString('es-AR') : 'Fecha no especificada'}
                      </p>
                      <p className="text-sm text-gray-600 ml-6">Plataforma: {app.interviewPlatform || 'N/A'}</p>
                      
                      {app.status === 'Entrevista Realizada' && (
                          <div className="mt-3">
                              <p className="text-sm font-medium text-gray-700">Resultado:</p>
                              <div className="mt-1 flex space-x-2">
                                  <button onClick={() => handleInterviewOutcome('Asignación')} className="text-xs px-3 py-1 bg-green-500 text-white rounded-full hover:bg-green-600 transition">
                                      Avanzó (Asignación)
                                  </button>
                                  <button onClick={() => handleInterviewOutcome('Descartado')} className="text-xs px-3 py-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition">
                                      Descartado
                                  </button>
                              </div>
                          </div>
                      )}

                      {app.status === 'Entrevista Pendiente' && (
                          <div className="mt-3 flex space-x-2">
                              <button onClick={() => openInterviewModal(app, 'interview')} className="text-xs px-3 py-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition flex items-center">
                                  <Edit className="w-3 h-3 mr-1"/> Reagendar
                              </button>
                              <button onClick={() => updateStatus(app.id, 'Entrevista Realizada')} className="text-xs px-3 py-1 bg-purple-500 text-white rounded-full hover:bg-purple-600 transition flex items-center">
                                  <CheckCircle className="w-3 h-3 mr-1"/> Marcar Realizada
                              </button>
                          </div>
                      )}
                  </div>
              )}

              {/* Si NO hay entrevista programada O si el estado es 'En Revisión' */}
              {!interviewScheduled && app.status === 'En Revisión' && (
                  <button 
                      onClick={() => openInterviewModal(app, 'interview')} 
                      className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold flex items-center justify-center"
                  >
                      <Video className="w-5 h-5 mr-2" /> Programar Entrevista Ahora
                  </button>
              )}
          </div>


          {/* Detalles del Postulante */}
          <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Información de Contacto y Perfil</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center text-gray-600"><Mail className="w-4 h-4 mr-2 text-blue-500" /> Correo: <span className="ml-2 font-medium text-gray-800 truncate">{app.email}</span></div>
            <div className="flex items-center text-gray-600"><Phone className="w-4 h-4 mr-2 text-blue-500" /> Teléfono: <span className="ml-2 font-medium text-gray-800">{app.phone}</span></div>
            <div className="flex items-center text-gray-600"><Briefcase className="w-4 h-4 mr-2 text-blue-500" /> Experiencia: <span className="ml-2 font-medium text-gray-800">{app.experience} años</span></div>
            {app.license && (
              <div className="flex items-center text-gray-600"><FileText className="w-4 h-4 mr-2 text-blue-500" /> Licencia: <span className="ml-2 font-medium text-gray-800">{app.license}</span></div>
            )}
            <div className="flex items-center text-gray-600"><Calendar className="w-4 h-4 mr-2 text-blue-500" /> Postulación: <span className="ml-2 font-medium text-gray-800">{app.appliedDate}</span></div>
          </div>

          {/* Notas y Comentarios */}
          <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 pt-4">Notas Internas</h4>
          <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700">
            {app.notes || "No hay notas añadidas para este postulante."}
          </div>

        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end rounded-b-xl">
          <button onClick={closeModal} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. Componente de la Fila de Postulante. (Sin cambios significativos, solo actualización de estados)
 */
const ApplicationRow = ({ app, openModal }) => {
  const statusClasses = STATUS_COLORS[app.status] || STATUS_COLORS['Postulado'];
  
  return (
    <tr 
      className="border-b border-gray-100 hover:bg-blue-50/50 cursor-pointer transition-colors"
      onClick={() => openModal(app)}
    >
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {app.name}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
        {app.position}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">
        {app.appliedDate}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusClasses}`}>
          {app.status}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <button 
          onClick={(e) => { e.stopPropagation(); openModal(app); }}
          className="text-blue-600 hover:text-blue-900 p-1 rounded-full hover:bg-blue-50 transition"
          aria-label={`Ver detalles de ${app.name}`}
        >
          <List className="w-5 h-5" />
        </button>
      </td>
    </tr>
  );
};

/**
 * 6. Componente Principal de la Aplicación.
 */
const App = () => {
  const { 
    applications, 
    metrics, 
    filter, 
    setFilter, 
    isSidebarOpen, 
    setIsSidebarOpen, 
    modal, 
    openModal, 
    closeModal, 
    updateStatus 
  } = useApplicationState(initialApplications);

  // Función para abrir el modal de entrevista desde el modal de detalles
  const handleOpenInterviewModal = (app) => {
    openModal(app, 'interview');
  }

  // Determinar el título del panel de contenido
  const getPanelTitle = () => {
    switch (filter) {
      case 'Dashboard':
        return 'Métricas Clave de Reclutamiento';
      case 'Activos':
        return 'Candidatos en Fases Intermedias (Revisión / Entrevista)';
      case 'Entrevista':
        return 'Control de Entrevistas (Pendientes y Realizadas)';
      case 'Todas':
        return 'Todas las Postulaciones';
      default:
        return `${filter} Postulaciones`;
    }
  };

  // Renderizado del contenido principal (Dashboard o Tabla)
  const renderMainContent = () => {
    if (filter === 'Dashboard') {
      // Vista de Dashboard/Métricas
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            icon={Users} 
            title="Total Postulados" 
            value={metrics.total} 
            color="bg-blue-600"
            onClick={() => setFilter('Todas')}
          />
          <MetricCard 
            icon={Clock} 
            title="Activos (Revisión/Entrevista)" 
            value={metrics.active} 
            color="bg-yellow-600"
            onClick={() => setFilter('Activos')}
          />
          <MetricCard 
            icon={Calendar} 
            title="A Entrevista" 
            value={metrics.interviewTotal} 
            color="bg-purple-600"
            onClick={() => setFilter('Entrevista')}
          />
          <MetricCard 
            icon={CheckCircle} 
            title="Puestos Asignados" 
            value={metrics.hired} 
            color="bg-green-600"
            onClick={() => setFilter('Asignación')}
          />
          
          {/* Gráfico de Distribución (Simulado como lista por el single-file mandate) */}
          <div className="lg:col-span-4 bg-white p-6 shadow-lg rounded-xl border border-gray-100">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Distribución por Fases</h3>
            <div className="space-y-3">
              {STATUS_OPTIONS.map(status => {
                const count = metrics.byStatus[status] || 0;
                const percentage = metrics.total > 0 ? (count / metrics.total) * 100 : 0;
                const statusClasses = STATUS_COLORS[status];
                
                // Usar un color base más oscuro para el relleno de la barra
                let barColor = 'bg-blue-500';
                if (status.includes('Entrevista')) barColor = 'bg-purple-500';
                if (status === 'Asignación') barColor = 'bg-green-500';
                if (status === 'Descartado') barColor = 'bg-red-500';

                return (
                  <div key={status} className="flex items-center">
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold mr-4 min-w-[100px] justify-center ${statusClasses}`}>
                      {status}
                    </span>
                    <div className="flex-grow bg-gray-200 rounded-full h-2.5">
                      <div 
                        className={`h-2.5 rounded-full ${barColor}`} 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="ml-3 text-sm font-medium text-gray-700 w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // Vista de Tabla de Postulaciones (para Todos, Activos, Entrevista, etc.)
    return (
      <div className="shadow-lg overflow-hidden border border-gray-200 rounded-xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Postulante
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  Puesto
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider hidden lg:table-cell">
                  Fecha Post.
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Fase
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {applications.length > 0 ? (
                applications.map(app => (
                  <ApplicationRow key={app.id} app={app} openModal={openModal} />
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    No hay postulaciones en esta fase.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    // Contenedor principal usando grid para el layout responsivo
    <div className="min-h-screen bg-gray-50 font-sans">
      
      {/* Sidebar - Oculta en desktop y visible como modal en móvil */}
      <Sidebar 
        filter={filter} 
        setFilter={setFilter} 
        isSidebarOpen={isSidebarOpen} 
        setIsSidebarOpen={setIsSidebarOpen} 
        metrics={metrics}
      />
      
      {/* Contenido Principal */}
      <div className={`lg:ml-64 ${isSidebarOpen ? 'lg:filter-none' : ''}`}>
        
        {/* Header Superior */}
        <header className="bg-white shadow-sm sticky top-0 z-30 border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
            
            {/* Botón Burger visible solo en móvil (lg:hidden) */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <h2 className="text-xl font-extrabold text-gray-900 ml-4 lg:ml-0">{getPanelTitle()}</h2>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-600 hidden sm:inline">Admin SPF</span>
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                A
              </div>
            </div>
          </div>
        </header>

        {/* Área de Contenido del Panel */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {renderMainContent()}
        </main>
      </div>

      {/* MODALES DINÁMICOS */}
      {modal.isOpen && modal.type === 'detail' && (
        <DetailModal 
          modal={modal} 
          closeModal={closeModal} 
          updateStatus={updateStatus} 
          openInterviewModal={handleOpenInterviewModal}
        />
      )}
      
      {modal.isOpen && modal.type === 'interview' && modal.data && (
        <InterviewModal 
            app={modal.data}
            updateStatus={updateStatus} 
            closeModal={closeModal} 
        />
      )}
    </div>
  );
};

export default App;
