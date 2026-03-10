



function StatCard({ icon, label, value, color }) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    emerald: 'from-emerald-500 to-emerald-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };
  const bgClass = colorClasses[color] || colorClasses.blue;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 px-3 py-2.5 sm:px-3.5 sm:py-3 hover:shadow-md transition-shadow flex items-center gap-2.5 grow basis-full sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(25%-0.75rem)]">
      <div className={`shrink-0 inline-flex p-1.5 sm:p-2 rounded-md bg-gradient-to-br ${bgClass} text-white`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[11px] sm:text-xs text-gray-600 font-medium leading-tight truncate">
          {label}
        </p>
        <p className="text-sm sm:text-base font-bold text-gray-900 leading-tight">
          {value}
        </p>
      </div>
    </div>
  );
}

export default StatCard;