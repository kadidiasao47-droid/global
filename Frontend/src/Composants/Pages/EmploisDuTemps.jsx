export default function Emplois() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">

      {/* Titre */}
      <h1 className="text-3xl font-bold text-blue-900 mb-8">
        Emploi du Temps
      </h1>

      {/* Tableau */}
      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full border-collapse">

          <thead className="bg-blue-900 text-white">

            <tr>

              <th className="p-4 border">
                Heure
              </th>

              <th className="p-4 border">
                Lundi
              </th>

              <th className="p-4 border">
                Mardi
              </th>

              <th className="p-4 border">
                Mercredi
              </th>

              <th className="p-4 border">
                Jeudi
              </th>

              <th className="p-4 border">
                Vendredi
              </th>

            </tr>

          </thead>

          <tbody>

            <tr className="text-center">

              <td className="p-4 border font-bold">
                08h - 10h
              </td>

              <td className="border">
                Mathématiques
              </td>

              <td className="border">
                Français
              </td>

              <td className="border">
                Anglais
              </td>

              <td className="border">
                SVT
              </td>

              <td className="border">
                Histoire
              </td>

            </tr>

            <tr className="text-center">

              <td className="p-4 border font-bold">
                10h - 12h
              </td>

              <td className="border">
                Physique
              </td>

              <td className="border">
                Sport
              </td>

              <td className="border">
                Mathématiques
              </td>

              <td className="border">
                Informatique
              </td>

              <td className="border">
                Français
              </td>

            </tr>

            <tr className="text-center">

              <td className="p-4 border font-bold">
                14h - 16h
              </td>

              <td className="border">
                Anglais
              </td>

              <td className="border">
                SVT
              </td>

              <td className="border">
                Histoire
              </td>

              <td className="border">
                Mathématiques
              </td>

              <td className="border">
                Physique
              </td>

            </tr>

          </tbody>

        </table>

      </div>

    </div>
  )
}