// Per-stop cost breakdown table with transport legs

export default function CostTable({ budget }) {
  const { stops, transport_legs } = budget;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-outline-variant/20">
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium">City</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-center">Nights</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-right">Hotel</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-right">Meals</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-right">Activities</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-right">Transport</th>
            <th className="py-5 px-4 text-label-caps text-on-surface-variant uppercase tracking-wider font-medium text-right">Total</th>
          </tr>
        </thead>
        <tbody className="text-data-tabular text-on-surface">
          {stops.map((stop, idx) => {
            const transportCost = idx < transport_legs.length ? transport_legs[idx].transport_cost : 0;
            const rowTotal = stop.stop_total + transportCost;
            return (
              <tr
                key={stop.stop_id}
                className="border-b border-outline-variant/10 hover:bg-surface/50 transition-colors"
              >
                <td className="py-5 px-4 font-medium">{stop.city_name}</td>
                <td className="py-5 px-4 text-center text-on-surface-variant">{stop.nights}</td>
                <td className="py-5 px-4 text-right">${stop.hotel_cost.toLocaleString()}</td>
                <td className="py-5 px-4 text-right">${stop.meals_cost.toLocaleString()}</td>
                <td className="py-5 px-4 text-right">${stop.activities_cost.toLocaleString()}</td>
                <td className="py-5 px-4 text-right text-on-surface-variant">
                  {transportCost > 0 ? `$${transportCost.toFixed(0)}` : '\u2014'}
                </td>
                <td className="py-5 px-4 text-right font-semibold">${rowTotal.toFixed(0)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-outline-variant/30">
            <td className="py-5 px-4 font-semibold text-on-surface" colSpan={2}>TOTAL</td>
            <td className="py-5 px-4 text-right font-semibold text-primary">${budget.total_hotel.toLocaleString()}</td>
            <td className="py-5 px-4 text-right font-semibold text-secondary">${budget.total_meals.toLocaleString()}</td>
            <td className="py-5 px-4 text-right font-semibold text-tertiary">${budget.total_activities.toLocaleString()}</td>
            <td className="py-5 px-4 text-right font-semibold text-outline">${budget.total_transport.toFixed(0)}</td>
            <td className="py-5 px-4 text-right font-bold text-on-surface text-[16px]">${budget.grand_total.toLocaleString()}</td>
          </tr>
        </tfoot>
      </table>

      {/* Transport legs detail */}
      {transport_legs.length > 0 && (
        <div className="mt-6 pt-6 border-t border-outline-variant/20">
          <h4 className="text-label-caps text-on-surface-variant mb-4">TRANSPORT LEGS</h4>
          <div className="flex flex-col gap-2">
            {transport_legs.map((leg, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 text-data-tabular text-on-surface-variant px-4 py-3 bg-surface-container-low/60 rounded-lg"
              >
                <span className="text-on-surface font-medium">{leg.from_city}</span>
                <span className="material-symbols-outlined text-[16px] text-outline">arrow_forward</span>
                <span className="text-on-surface font-medium">{leg.to_city}</span>
                <span className="ml-auto text-outline">{leg.distance_km.toFixed(0)} km</span>
                <span className="text-primary font-medium">${leg.transport_cost.toFixed(0)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
