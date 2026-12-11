import { useState } from "react";
import WellnessCard from "../WellnessCard/WellnessCard.jsx";
import WellnessModal from "../WellnessModal/WellnessModal.jsx";
import {
  wellnessActivities,
  WELLNESS_CATEGORIES,
} from "../../utils/wellnessActivities.js";
import { completeWellnessActivity } from "../../utils/storage.js";
import "./WellnessBrowse.css";

/* Grouped by what you'd reach for, in the order you'd reach for it.
   A flat grid of fourteen tools means reading all fourteen names
   while you're already struggling to think, which is the moment most
   of these are for. */
function WellnessBrowse() {
  const [selectedActivity, setSelectedActivity] = useState(null);

  const handleComplete = (durationSeconds) => {
    completeWellnessActivity(selectedActivity.id, durationSeconds)
      .then(() => setSelectedActivity(null))
      .catch(console.error);
  };

  return (
    <main className="wellness-browse">
      <h2 className="wellness-browse__title">Wellness</h2>
      <p className="wellness-browse__intro">
        Fourteen tools. Pick by what&apos;s happening, not by what sounds
        impressive.
      </p>

      {WELLNESS_CATEGORIES.map((category) => {
        const activities = wellnessActivities.filter(
          (a) => a.category === category.id,
        );
        if (activities.length === 0) return null;

        return (
          <section key={category.id} className="wellness-browse__group">
            <div className="wellness-browse__group-head">
              <h3 className="wellness-browse__group-title">
                {category.label}
              </h3>
              <span className="wellness-browse__group-blurb">
                {category.blurb}
              </span>
            </div>

            <ul className="wellness-browse__list">
              {activities.map((activity) => (
                <WellnessCard
                  key={activity.id}
                  activity={activity}
                  onCardClick={setSelectedActivity}
                />
              ))}
            </ul>
          </section>
        );
      })}

      {selectedActivity && (
        <WellnessModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onComplete={handleComplete}
        />
      )}
    </main>
  );
}

export default WellnessBrowse;
