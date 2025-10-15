import React, { useState, useMemo } from 'react';
import { Menu, X, Users, Briefcase, FileText, CheckCircle, Clock, Trash2, TrendingUp, ChevronDown, List, Mail, Phone, Calendar, Video, Edit, Clock10, LogOut, ChevronLeft, ChevronRight, Settings } from 'lucide-react';

// --- CONFIGURACIÓN Y DATOS INICIALES ---

const ITEMS_PER_PAGE = 10; // Límite de postulantes por página para la paginación

// Colores profesionales basados en una paleta de logística (Azul profundo, carbón y acentos neutros)
const STATUS_COLORS = {
  'Postulado': 'bg-gray-100 text-gray-700 ring-gray-600/20',
  'En Revisión': 'bg-blue-100 text-blue-700 ring-blue-600/20',
  'Entrevista Pendiente': 'bg-yellow-100 text-yellow-700 ring-yellow-600/20',
  'Entrevista Realizada': 'bg-purple-100 text-purple-700 ring-purple-600/20',
  'Asignación': 'bg-green-100 text-green-700 ring-green-600/20',
  'Descartado': 'bg-red-100 text-red-700 ring-red-600/20',
};

const STATUS_OPTIONS = Object.keys(STATUS_COLORS);

// Datos de postulantes simulados (aumentados para probar paginación)
const initialApplications = [
    { id: 1, name: "Ana Torres", position: "Delivery Driver", status: "Entrevista Pendiente", experience: 3, license: "Clase B", phone: "555-1234", email: "ana.torres@mail.com", appliedDate: "2025-10-15", notes: "Experiencia previa con Amazon. Excelente historial de manejo.", interviewDate: "2025-10-18T10:00" },
    { id: 2, name: "Javier Ruiz", position: "Warehouse Associate", status: "En Revisión", experience: 5, license: "N/A", phone: "555-5678", email: "javier.ruiz@mail.com", appliedDate: "2025-10-18", notes: "Certificación en manejo de montacargas.", interviewDate: null },
    { id: 3, name: "Carlos Soto", position: "Delivery Driver", status: "Postulado", experience: 1, license: "Clase C", phone: "555-9012", email: "carlos.soto@mail.com", appliedDate: "2025-10-20", notes: "Recién llegado al área, muy motivado.", interviewDate: null },
    { id: 4, name: "María López", position: "Logistics Coordinator", status: "Asignación", experience: 8, license: "Clase B", phone: "555-3456", email: "maria.lopez@mail.com", appliedDate: "2025-10-10", notes: "Liderazgo comprobado en operaciones de última milla.", interviewDate: null },
    { id: 5, name: "Pedro Gil", position: "Delivery Driver", status: "Descartado", experience: 2, license: "Clase B", phone: "555-7890", email: "pedro.gil@mail.com", appliedDate: "2025-10-22", notes: "Falta de documentación de antecedentes completa.", interviewDate: null },
    { id: 6, name: "Elena Ramos", position: "Warehouse Associate", status: "Entrevista Realizada", experience: 4, license: "N/A", phone: "555-1122", email: "elena.ramos@mail.com", appliedDate: "2025-10-25", notes: "Bilingüe. Busca turno nocturno.", interviewDate: "2025-10-14T15:30" },
    { id: 7, name: "Ricardo Mena", position: "Logistics Coordinator", status: "En Revisión", experience: 6, license: "N/A", phone: "555-3344", email: "ricardo.m@mail.com", appliedDate: "2025-10-26", notes: "Experto en optimización de rutas.", interviewDate: null },
    { id: 8, name: "Sofia Vera", position: "Delivery Driver", status: "Postulado", experience: 1, license: "Clase B", phone: "555-5566", email: "sofia.v@mail.com", appliedDate: "2025-10-27", notes: "Recomendada por un empleado actual.", interviewDate: null },
    { id: 9, name: "Hugo Reyes", position: "Warehouse Associate", status: "Entrevista Pendiente", experience: 3, license: "N/A", phone: "555-7788", email: "hugo.r@mail.com", appliedDate: "2025-10-28", notes: "Certificación de seguridad industrial.", interviewDate: "2025-11-05T14:00" },
    { id: 10, name: "Laura Díaz", position: "Delivery Driver", status: "Asignación", experience: 4, license: "Clase B", phone: "555-9900", email: "laura.d@mail.com", appliedDate: "2025-10-29", notes: "Contratación rápida, alta demanda en su zona.", interviewDate: null },
    
    // Más datos para simular paginación
    { id: 11, name: "Juan Pérez", position: "Delivery Driver", status: "Postulado", experience: 1, license: "Clase C", phone: "555-1011", email: "juan.p@mail.com", appliedDate: "2025-10-30", notes: "Pendiente de revisión de antecedentes.", interviewDate: null },
    { id: 12, name: "Marta Gómez", position: "Warehouse Associate", status: "En Revisión", experience: 2, license: "N/A", phone: "555-1213", email: "marta.g@mail.com", appliedDate: "2025-10-31", notes: "Experiencia en manejo de inventario.", interviewDate: null },
    { id: 13, name: "David Castro", position: "Logistics Coordinator", status: "Entrevista Realizada", experience: 10, license: "Clase B", phone: "555-1415", email: "david.c@mail.com", appliedDate: "2025-11-01", notes: "Candidato top para puesto senior.", interviewDate: "2025-11-04T09:30" },
    { id: 14, name: "Fernanda Luna", position: "Delivery Driver", status: "Postulado", experience: 0, license: "Clase B", phone: "555-1617", email: "fernanda.l@mail.com", appliedDate: "2025-11-02", notes: "Sin experiencia, pero con licencia y ganas.", interviewDate: null },
    { id: 15, name: "Gabriel Nuez", position: "Warehouse Associate", status: "Descartado", experience: 7, license: "N/A", phone: "555-1819", email: "gabriel.n@mail.com", appliedDate: "2025-11-03", notes: "No cumplió con el requisito de disponibilidad de horario.", interviewDate: null },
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
  const [filter, setFilter] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Para mobile
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false); // Para desktop
  const [modal, setModal] = useState({ isOpen: false, data: null, type: 'detail' });
  const [currentPage, setCurrentPage] = useState(1);
  const [logoUrl, setLogoUrl] = useState('');

  // Lógica de filtrado
  const allFilteredApplications = useMemo(() => {
    setCurrentPage(1);
    switch (filter) {
      case 'Activos':
        return applications.filter(app => ['En Revisión', 'Entrevista Pendiente', 'Entrevista Realizada'].includes(app.status));
      case 'Entrevista':
        return applications.filter(app => app.status.startsWith('Entrevista'));
      case 'Asignación':
        return applications.filter(app => app.status === 'Asignación');
      case 'Descartado':
        return applications.filter(app => app.status === 'Descartado');
      case 'Todas':
      default:
        return applications;
    }
  }, [applications, filter]);
  
  // Lógica de paginación
  const totalPages = Math.ceil(allFilteredApplications.length / ITEMS_PER_PAGE);
  const applicationsPaginated = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return allFilteredApplications.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [allFilteredApplications, currentPage]);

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
    if (modal.isOpen && modal.data?.id === id) {
      setModal(prev => ({ ...prev, data: { ...prev.data, status: newStatus, ...extraData } }));
    }
  };

  const updateNotes = (id, newNotes) => {
    setApplications(prevApps => prevApps.map(app => 
      app.id === id 
        ? { ...app, notes: newNotes } 
        : app
    ));
    if (modal.isOpen && modal.data?.id === id) {
      setModal(prev => ({ ...prev, data: { ...prev.data, notes: newNotes } }));
    }
  };

  const openModal = (application, type = 'detail') => {
    setModal({ isOpen: true, data: application, type });
  };

  const closeModal = () => {
    setModal({ isOpen: false, data: null, type: 'detail' });
  };
  
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return {
    applications: applicationsPaginated,
    allFilteredApplications,
    metrics,
    filter,
    setFilter,
    isSidebarOpen,
    setIsSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    modal,
    openModal,
    closeModal,
    updateStatus,
    updateNotes,
    currentPage,
    totalPages,
    goToPage,
    logoUrl,
    setLogoUrl,
  };
};

// --- COMPONENTES UI ---

/**
 * 1. Componente para las tarjetas de Métricas (Dashboard).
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
const Sidebar = ({ filter, setFilter, isSidebarOpen, setIsSidebarOpen, sidebarCollapsed, setSidebarCollapsed, metrics, logoUrl }) => {
  const NavItem = ({ name, icon: Icon, currentFilter, countGetter }) => (
    <button
      onClick={() => {
        setFilter(name);
        setIsSidebarOpen(false);
      }}
      className={`flex items-center w-full px-3 py-3 rounded-xl text-left transition-colors duration-200 group ${
        currentFilter === name
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
          : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
      } ${sidebarCollapsed ? 'justify-center' : ''}`}
      title={name}
    >
      <Icon className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5 mr-3'} flex-shrink-0 ${currentFilter === name ? 'text-white' : 'text-gray-400 group-hover:text-blue-500'}`} />
      {!sidebarCollapsed && (
        <>
          <span className="flex-grow font-semibold truncate text-sm">{name}</span>
          {name !== 'Dashboard' && (
            <span className={`px-2 py-0.5 text-xs font-bold rounded-full flex-shrink-0 ml-2 ${currentFilter === name ? 'bg-white text-blue-600' : 'bg-gray-200 text-gray-700'}`}>
              {countGetter(metrics)}
            </span>
          )}
        </>
      )}
    </button>
  );

  return (
    <div className={`fixed inset-y-0 left-0 transition-all duration-300 ease-in-out bg-white ${sidebarCollapsed ? 'w-20' : 'w-64'} z-30 shadow-xl lg:shadow-none border-r border-gray-200 flex flex-col h-screen ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="flex justify-between items-center p-6 border-b border-gray-100 flex-shrink-0 min-h-[80px]">
        {!sidebarCollapsed ? (
          <h1 className="text-xl font-extrabold text-gray-900 flex items-center">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo CRM" className="w-8 h-8 mr-2 object-contain" onError={(e) => {e.target.style.display='none'; e.target.nextSibling.style.display='inline-block';}}/>
            ) : (
              <Briefcase className="w-6 h-6 mr-2 text-blue-600" />
            )}
            <span className={logoUrl ? 'hidden' : 'inline-block'}>SPF <span className="text-blue-600">Recruit</span></span>
          </h1>
        ) : (
          <Briefcase className="w-6 h-6 text-blue-600 mx-auto" />
        )}
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="p-4 flex-1 flex flex-col justify-center space-y-2">
        <NavItem name="Dashboard" icon={TrendingUp} currentFilter={filter} countGetter={() => ''} />
        {!sidebarCollapsed && <h2 className="text-xs font-semibold uppercase text-gray-400 pt-6 pb-2 px-3">Flujo de Candidatos</h2>}
        {sidebarCollapsed && <div className="border-t border-gray-200 my-3"></div>}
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

      <div className="p-4 border-t border-gray-100 flex-shrink-0 mt-auto">
        <button
          onClick={() => alert("Cierre de sesión simulado. ¡Listo para el futuro Login!")}
          className={`flex items-center w-full px-3 py-3 rounded-xl text-left text-red-600 hover:bg-red-50 transition-colors duration-200 group ${sidebarCollapsed ? 'justify-center' : ''}`}
          title="Cerrar Sesión"
        >
          <LogOut className={`${sidebarCollapsed ? 'w-6 h-6' : 'w-5 h-5 mr-3'} flex-shrink-0 text-red-500 group-hover:text-red-600`} />
          {!sidebarCollapsed && <span className="font-semibold text-sm">Cerrar Sesión</span>}
        </button>
      </div>
      
      <div className="px-3 py-3 w-full border-t border-gray-100 flex-shrink-0 bg-gray-50">
         {!sidebarCollapsed && <p className="text-xs text-gray-500 mb-2 text-center">SPF Logistics App Manager</p>}
         <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={`text-xs text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded-lg p-2 flex items-center justify-center w-full transition-colors ${sidebarCollapsed ? 'mx-auto' : ''}`}
            title={sidebarCollapsed ? "Expandir sidebar" : "Contraer sidebar"}
         >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 mr-1" /> <span className="text-xs">Contraer</span>
              </>
            )}
         </button>
      </div>
    </div>
  );
};

/**
 * 3. Componente de Paginación.
 */
const Pagination = ({ currentPage, totalPages, goToPage, totalItems }) => {
    if (totalPages <= 1) return null;

    const renderPageButtons = () => {
        const buttons = [];
        const maxVisible = 5;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);

        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            buttons.push(
                <button
                    key={i}
                    onClick={() => goToPage(i)}
                    className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors duration-150 ${
                        i === currentPage
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                >
                    {i}
                </button>
            );
        }
        return buttons;
    };

    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-white border-t border-gray-200 rounded-b-xl">
            <div className="text-sm text-gray-600 mb-2 sm:mb-0">
                Mostrando <span className="font-semibold">{startItem}</span> a <span className="font-semibold">{endItem}</span> de <span className="font-semibold">{totalItems}</span> postulantes
            </div>
            
            <div className="flex space-x-1">
                <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                {renderPageButtons()}

                <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg bg-white text-gray-500 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

/**
 * 4. Componente Modal para Programar Entrevista.
 */
const InterviewModal = ({ app, updateStatus, closeModal }) => {
    const [dateTime, setDateTime] = useState(app.interviewDate || '');
    const [platform, setPlatform] = useState('Google Meet');
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);

    // Generar días del mes actual
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];
        
        for (let day = 1; day <= lastDay.getDate(); day++) {
            days.push(new Date(year, month, day));
        }
        return days;
    };

    const allDays = getDaysInMonth(currentMonth);
    const [currentDayIndex, setCurrentDayIndex] = useState(0);
    const daysPerPage = 10;
    const visibleDays = allDays.slice(currentDayIndex, currentDayIndex + daysPerPage);
    const totalDayPages = Math.ceil(allDays.length / daysPerPage);

    const goToPrevDays = () => {
        if (currentDayIndex > 0) {
            setCurrentDayIndex(Math.max(0, currentDayIndex - daysPerPage));
        }
    };

    const goToNextDays = () => {
        if (currentDayIndex + daysPerPage < allDays.length) {
            setCurrentDayIndex(currentDayIndex + daysPerPage);
        }
    };

    const handleDateSelect = (date) => {
        setSelectedDate(date);
        // Formatear fecha para datetime-local
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const time = dateTime ? dateTime.split('T')[1] : '10:00';
        setDateTime(`${year}-${month}-${day}T${time}`);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!dateTime) return;

        updateStatus(app.id, 'Entrevista Pendiente', { 
            interviewDate: dateTime,
            interviewPlatform: platform,
        });
        closeModal();
    };

    const isToday = (date) => {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    const isSelected = (date) => {
        return selectedDate && date.toDateString() === selectedDate.toDateString();
    };

    return (
        <div 
          className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
        >
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 scale-100"
                onClick={e => e.stopPropagation()}
            >
                <form onSubmit={handleSubmit}>
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-gray-900 flex items-center"><Calendar className="w-5 h-5 mr-2 text-blue-600" /> Programar Entrevista: {app.name}</h3>
                        <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"><X className="w-6 h-6" /></button>
                    </div>

                    <div className="p-6 space-y-5">
                        <p className="text-sm text-gray-600">Selecciona la fecha en el calendario y confirma la hora para notificar al candidato.</p>
                        
                        {/* Calendario con paginación */}
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-lg font-bold text-gray-800">
                                    {currentMonth.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}
                                </h4>
                                <div className="flex space-x-2">
                                    <button
                                        type="button"
                                        onClick={goToPrevDays}
                                        disabled={currentDayIndex === 0}
                                        className="p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={goToNextDays}
                                        disabled={currentDayIndex + daysPerPage >= allDays.length}
                                        className="p-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-5 gap-2">
                                {visibleDays.map((date, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleDateSelect(date)}
                                        className={`p-3 rounded-lg text-center transition-all ${
                                            isSelected(date)
                                                ? 'bg-blue-600 text-white shadow-lg'
                                                : isToday(date)
                                                ? 'bg-blue-100 text-blue-700 border-2 border-blue-400'
                                                : 'bg-white hover:bg-gray-100 border border-gray-200'
                                        }`}
                                    >
                                        <div className="text-xs font-medium">
                                            {date.toLocaleDateString('es-AR', { weekday: 'short' })}
                                        </div>
                                        <div className="text-lg font-bold mt-1">
                                            {date.getDate()}
                                        </div>
                                    </button>
                                ))}
                            </div>
                            
                            <div className="mt-3 text-center text-xs text-gray-500">
                                Página {Math.floor(currentDayIndex / daysPerPage) + 1} de {totalDayPages}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="interview-datetime" className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora Completa</label>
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
 * 5. Componente Modal de Detalles y Gestión.
 */
const DetailModal = ({ modal, closeModal, updateStatus, updateNotes, openInterviewModal }) => {
  if (!modal.isOpen || !modal.data) return null;

  const app = modal.data;
  const statusClasses = STATUS_COLORS[app.status] || STATUS_COLORS['Postulado'];
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState(app.notes || '');

  const handleStatusChange = (e) => {
    updateStatus(app.id, e.target.value);
  };
  
  const handleInterviewOutcome = (outcomeStatus) => {
      updateStatus(app.id, outcomeStatus, { 
          status: outcomeStatus
      });
      closeModal();
  };

  const handleSaveNotes = () => {
    updateNotes(app.id, notesValue);
    setEditingNotes(false);
  };

  const interviewScheduled = app.status === 'Entrevista Pendiente' || app.status === 'Entrevista Realizada';

  return (
    <div 
      className="fixed inset-0 bg-gray-900 bg-opacity-75 z-50 flex justify-center items-center p-4 transition-opacity duration-300"
    >
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100"
        onClick={e => e.stopPropagation()}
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
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center mb-4 sm:mb-0">
              <span className="text-sm font-medium text-gray-500 mr-3">ESTADO ACTUAL:</span>
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${statusClasses}`}>
                {app.status}
              </span>
            </div>
            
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
          
          <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 pt-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" /> Gestión de Entrevista
          </h4>
          
          <div className="space-y-3">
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
                          <div className="mt-4 pt-3 border-t border-purple-200">
                              <p className="text-sm font-bold text-gray-700 mb-2">Decisión del Reclutador (Avance):</p>
                              <div className="mt-1 flex space-x-3">
                                  <button onClick={() => handleInterviewOutcome('Asignación')} className="text-sm px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold flex items-center shadow-md">
                                      <CheckCircle className="w-4 h-4 mr-2"/> Avanzar a Asignación
                                  </button>
                                  <button onClick={() => handleInterviewOutcome('Descartado')} className="text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold flex items-center shadow-md">
                                      <Trash2 className="w-4 h-4 mr-2"/> Descartar Candidato
                                  </button>
                              </div>
                          </div>
                      )}

                      {app.status === 'Entrevista Pendiente' && (
                          <div className="mt-3 flex space-x-2">
                              <button onClick={() => openInterviewModal(app, 'interview')} className="text-xs px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center">
                                  <Edit className="w-3 h-3 mr-1"/> Reagendar
                              </button>
                              <button onClick={() => updateStatus(app.id, 'Entrevista Realizada')} className="text-xs px-3 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition flex items-center">
                                  <CheckCircle className="w-3 h-3 mr-1"/> Marcar Realizada
                              </button>
                          </div>
                      )}
                  </div>
              )}

              {!interviewScheduled && app.status === 'En Revisión' && (
                  <button 
                      onClick={() => openInterviewModal(app, 'interview')} 
                      className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold flex items-center justify-center shadow-md"
                  >
                      <Video className="w-5 h-5 mr-2" /> Programar Entrevista Ahora
                  </button>
              )}
          </div>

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

          <h4 className="text-lg font-semibold text-gray-800 border-b pb-2 pt-4 flex items-center justify-between">
            <span>Notas Internas</span>
            {!editingNotes && (
              <button 
                onClick={() => setEditingNotes(true)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                <Edit className="w-4 h-4 mr-1" /> Editar
              </button>
            )}
          </h4>
          {editingNotes ? (
            <div className="space-y-3">
              <textarea
                value={notesValue}
                onChange={(e) => setNotesValue(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 min-h-[100px]"
                placeholder="Añade notas sobre el candidato..."
              />
              <div className="flex space-x-2">
                <button 
                  onClick={handleSaveNotes}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-sm"
                >
                  Guardar
                </button>
                <button 
                  onClick={() => {
                    setEditingNotes(false);
                    setNotesValue(app.notes || '');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold text-sm"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700">
              {app.notes || "No hay notas añadidas para este postulante."}
            </div>
          )}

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
 * 6. Componente de la Fila de Postulante.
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
 * 6.5. Componente de Vista de Calendario de Entrevistas.
 */
const InterviewCalendarView = ({ applications, openModal }) => {
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const daysToShow = 10;

  // Agrupar entrevistas por fecha
  const interviewsByDate = useMemo(() => {
    const grouped = {};
    applications.forEach(app => {
      if (app.interviewDate) {
        const dateKey = new Date(app.interviewDate).toDateString();
        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }
        grouped[dateKey].push(app);
      }
    });
    return grouped;
  }, [applications]);

  // Generar próximos 30 días
  const upcomingDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateKey = date.toDateString();
      const interviews = interviewsByDate[dateKey] || [];
      days.push({
        date,
        dateKey,
        interviews,
        count: interviews.length
      });
    }
    return days;
  }, [interviewsByDate]);

  const visibleDays = upcomingDays.slice(currentDayIndex, currentDayIndex + daysToShow);

  const goToPrevDays = () => {
    if (currentDayIndex > 0) {
      setCurrentDayIndex(Math.max(0, currentDayIndex - daysToShow));
    }
  };

  const goToNextDays = () => {
    if (currentDayIndex + daysToShow < upcomingDays.length) {
      setCurrentDayIndex(currentDayIndex + daysToShow);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const handleDayClick = (dayData) => {
    setSelectedDay(dayData);
  };

  return (
    <div className="space-y-6">
      {/* Línea de tiempo de días */}
      <div className="bg-white p-6 shadow-lg rounded-xl border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-800">Calendario de Entrevistas</h3>
          <div className="flex space-x-2">
            <button
              onClick={goToPrevDays}
              disabled={currentDayIndex === 0}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goToNextDays}
              disabled={currentDayIndex + daysToShow >= upcomingDays.length}
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Timeline de días */}
        <div className="grid grid-cols-5 lg:grid-cols-10 gap-3">
          {visibleDays.map((dayData, idx) => {
            const isPending = dayData.interviews.some(app => app.status === 'Entrevista Pendiente');
            const isCompleted = dayData.interviews.every(app => app.status === 'Entrevista Realizada');
            
            return (
              <button
                key={idx}
                onClick={() => handleDayClick(dayData)}
                className={`p-3 rounded-xl text-center transition-all border-2 ${
                  isToday(dayData.date)
                    ? 'border-blue-500 bg-blue-50'
                    : dayData.count > 0
                    ? isPending
                      ? 'border-yellow-300 bg-yellow-50 hover:bg-yellow-100'
                      : 'border-purple-300 bg-purple-50 hover:bg-purple-100'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="text-xs font-medium text-gray-500 uppercase">
                  {dayData.date.toLocaleDateString('es-AR', { weekday: 'short' })}
                </div>
                <div className="text-2xl font-bold mt-1 text-gray-900">
                  {dayData.date.getDate()}
                </div>
                {dayData.count > 0 && (
                  <div className={`mt-2 text-xs font-bold px-2 py-1 rounded-full ${
                    isPending ? 'bg-yellow-500 text-white' : 'bg-purple-500 text-white'
                  }`}>
                    {dayData.count} Cita{dayData.count > 1 ? 's' : ''}
                  </div>
                )}
                {dayData.count === 0 && (
                  <div className="mt-2 text-xs text-gray-400">
                    0 Cita(s)
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Detalle del día seleccionado */}
      {selectedDay && selectedDay.count > 0 && (
        <div className="bg-white p-6 shadow-lg rounded-xl border border-gray-100">
          <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
            Entrevistas del {selectedDay.date.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </h4>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Postulante</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Puesto</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Hora</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Fase</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {selectedDay.interviews
                  .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate))
                  .map(app => {
                    const statusClasses = STATUS_COLORS[app.status];
                    return (
                      <tr 
                        key={app.id}
                        onClick={() => openModal(app)}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{app.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{app.position}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 flex items-center">
                          <Clock className="w-4 h-4 mr-2 text-gray-400" />
                          {new Date(app.interviewDate).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${statusClasses}`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mensaje cuando no hay día seleccionado */}
      {!selectedDay && (
        <div className="bg-gray-50 p-8 rounded-xl border-2 border-dashed border-gray-300 text-center">
          <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500 font-medium">Selecciona un día del calendario para ver las entrevistas programadas</p>
        </div>
      )}

      {/* Mensaje cuando el día seleccionado no tiene entrevistas */}
      {selectedDay && selectedDay.count === 0 && (
        <div className="bg-gray-50 p-8 rounded-xl border-2 border-dashed border-gray-300 text-center">
          <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <p className="text-gray-500 font-medium">No hay entrevistas programadas para este día</p>
        </div>
      )}
    </div>
  );
};

/**
 * 7. Componente Principal de la Aplicación.
 */
const App = () => {
  const { 
    applications, 
    allFilteredApplications,
    metrics, 
    filter, 
    setFilter, 
    isSidebarOpen, 
    setIsSidebarOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    modal, 
    openModal, 
    closeModal, 
    updateStatus,
    updateNotes,
    currentPage,
    totalPages,
    goToPage,
    logoUrl,
    setLogoUrl,
  } = useApplicationState(initialApplications);

  const handleOpenInterviewModal = (app) => {
    openModal(app, 'interview');
  }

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

  const renderMainContent = () => {
    if (filter === 'Dashboard') {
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
            title="EN ESPERA" 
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
          
          <div className="lg:col-span-4 bg-white p-6 shadow-lg rounded-xl border border-gray-100">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Distribución por Fases</h3>
            <div className="space-y-3">
              {STATUS_OPTIONS.map(status => {
                const count = metrics.byStatus[status] || 0;
                const percentage = metrics.total > 0 ? (count / metrics.total) * 100 : 0;
                const statusClasses = STATUS_COLORS[status];
                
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

    // Vista especial de calendario para Entrevistas
    if (filter === 'Entrevista') {
      return <InterviewCalendarView applications={allFilteredApplications} openModal={openModal} />;
    }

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
        
        <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            goToPage={goToPage}
            totalItems={allFilteredApplications.length}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex">
      
      <Sidebar 
        filter={filter} 
        setFilter={setFilter} 
        isSidebarOpen={isSidebarOpen} 
        setIsSidebarOpen={setIsSidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        metrics={metrics}
        logoUrl={logoUrl}
      />

      {/* Overlay para mobile cuando el sidebar está abierto */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
        
        <header className="bg-white shadow-sm sticky top-0 z-20 border-b border-gray-100 flex-shrink-0">
          <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
            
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

        <main className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1">
          {renderMainContent()}
        </main>
      </div>

      {modal.isOpen && modal.type === 'detail' && (
        <DetailModal 
          modal={modal} 
          closeModal={closeModal} 
          updateStatus={updateStatus}
          updateNotes={updateNotes}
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