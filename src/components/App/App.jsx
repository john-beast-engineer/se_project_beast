import { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Header from "../Header/Header.jsx";
import Browse from "../Browse/Browse.jsx";
import Workouts from "../Workouts/Workouts.jsx";
import Dashboard from "../Dashboard/Dashboard.jsx";
import WorkoutSection from "../WorkoutSection/WorkoutSection.jsx";
import WellnessSection from "../WellnessSection/WellnessSection.jsx";
import WellnessBrowse from "../WellnessBrowse/WellnessBrowse.jsx";
import RegisterModal from "../RegisterModal/RegisterModal.jsx";
import LoginModal from "../LoginModal/LoginModal.jsx";
import ProfileModal from "../ProfileModal/ProfileModal.jsx";
import Welcome from "../Welcome/Welcome.jsx";
import Survey from "../Survey/Survey.jsx";
import Admin from "../Admin/Admin.jsx";
import { clearLocalAppData, TOUR_SEEN_KEY } from "../../utils/localData.js";
import {
  deleteAccount,
  createHabit,
  getHabits,
  getUnreadCount,
} from "../../utils/storage.js";
import BottomNav from "../BottomNav/BottomNav.jsx";
import Habits from "../Habits/Habits.jsx";
import Messages from "../Messages/Messages.jsx";
import CheckIn from "../CheckIn/CheckIn.jsx";
import Splash from "../Splash/Splash.jsx";
import { CurrentUserContext } from "../../contexts/CurrentUserContext.js";
import { DraftWorkoutProvider } from "../../contexts/DraftWorkoutProvider.jsx";
import ProtectedRoute from "../ProtectedRoute/ProtectedRoute.jsx";
import { register, login, checkToken } from "../../utils/auth.js";
import { setToken, getToken, removeToken } from "../../utils/token.js";
import "./App.css";

const Sandbox = import.meta.env.DEV
  ? lazy(() => import("../../sandbox/Sandbox.jsx"))
  : null;

function App() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeModal, setActiveModal] = useState("");
  /* Seeded from whether a token exists at all. With no token there is
     nothing to check, so starting this false lets the effect below
     stay purely asynchronous instead of synchronously setting state on
     mount and triggering a second render before anything is painted. */
  const [isAuthChecking, setIsAuthChecking] = useState(() =>
    Boolean(getToken()),
  );
  const [authError, setAuthError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [workoutBeingEdited, setWorkoutBeingEdited] = useState(null);
  const [justRegistered, setJustRegistered] = useState(false);
  /* Opened from Profile rather than forced at signup. A fifty-item
     intake before somebody has seen the app is how you lose them on
     the first screen. */
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);
  const [existingHabitNames, setExistingHabitNames] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    checkToken(token)
      .then((user) => {
        setCurrentUser(user);
        setIsLoggedIn(true);
      })
      .catch(console.error)
      .finally(() => setIsAuthChecking(false));
  }, []);

  const handleOpenRegister = () => {
    setActiveModal("register");
    setAuthError("");
    setRegisterError("");
  };
  const handleOpenLogin = () => {
    setActiveModal("login");
    setAuthError("");
    setRegisterError("");
  };
  const handleCloseModal = () => setActiveModal("");

  const handleRegister = ({ name, email, password }) => {
    setRegisterError("");
    register({ name, email, password })
      .then(() => handleLogin({ email, password }))
      .then((signedIn) => {
        /* Only if the sign-in that follows registration actually
           succeeded. Showing a welcome screen to somebody who is not
           logged in would strand them on it. */
        if (signedIn) setJustRegistered(true);
      })
      .catch((err) => {
        if (String(err).includes("409")) {
          setRegisterError("That email is already registered.");
        } else {
          setRegisterError("Something went wrong. Please try again.");
        }
      });
  };

  /* Resolves to whether the sign-in succeeded, so registration can
     chain on it. Existing callers ignore the value. */
  const handleLogin = ({ email, password }) => {
    setAuthError("");
    return login({ email, password })
      .then((res) => {
        setToken(res.token);
        return checkToken(res.token);
      })
      .then((user) => {
        setCurrentUser(user);
        setIsLoggedIn(true);
        handleCloseModal();
        return true;
      })
      .catch(() => {
        setAuthError("Incorrect email or password.");
        return false;
      });
  };

  /* The badge is polled rather than pushed, and only while the tab is
     in front. A minute is slow for a chat and right for correspondence:
     often enough to notice a reply in a session, rare enough that a
     sleeping instance is not held awake by the badge alone. */
  useEffect(() => {
    /* Nothing to clear here: the badge starts at zero and logging out
       resets it, so this only ever has to not start polling. */
    if (!isLoggedIn) return undefined;

    const check = () =>
      getUnreadCount()
        .then(({ unread }) => setUnreadMessages(unread))
        .catch(() => {});

    let timer = null;
    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };
    const start = () => {
      stop();
      timer = window.setInterval(check, 60000);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        check();
        start();
      } else {
        stop();
      }
    };

    check();
    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isLoggedIn]);

  const handleLogout = () => {
    removeToken();
    setIsLoggedIn(false);
    setCurrentUser({});
    setJustRegistered(false);
    setIsSurveyOpen(false);
    setUnreadMessages(0);
  };

  /* Created one after another rather than with Promise.all: the
     server stamps each habit's order from how many already exist, so
     firing them together would race and leave the list in an order
     nobody chose. Three habits, so the wait is not worth a batch
     endpoint. */
  /* Existing names are loaded when the survey opens so the confirm
     screen can mark anything already set up, rather than silently
     creating a second "Drink water" beside the first. */
  const openSurvey = () => {
    handleCloseModal();
    setIsSurveyOpen(true);
    getHabits()
      .then((habits) => setExistingHabitNames(habits.map((h) => h.name)))
      .catch(() => setExistingHabitNames([]));
  };

  const handleSurveyFinish = (habits) =>
    habits
      .reduce(
        (chain, habit) => chain.then(() => createHabit(habit)),
        Promise.resolve(),
      )
      .then(() => {
        setIsSurveyOpen(false);
        /* Land on the habits they just built. The page fetches on
           mount, so this doubles as the refresh. */
        navigate("/habits");
      });

  /* The tour is no longer forced on arrival. Taking the offer here
     simply leaves the seen flag unset, so the dashboard's existing
     first-visit check opens it; declining sets the flag now. The
     dashboard needed no change for either. */
  const handleFinishWelcome = (wantsTour) => {
    if (!wantsTour) localStorage.setItem(TOUR_SEEN_KEY, "1");
    setJustRegistered(false);
  };

  /* Returns the promise so the modal can keep itself open and say so
     if this fails. Local data goes only after the server confirms:
     wiping first and then failing would leave someone with an intact
     account and their notes gone. */
  const handleDeleteAccount = () =>
    deleteAccount().then(() => {
      clearLocalAppData();
      handleCloseModal();
      handleLogout();
    });

  /* Ahead of the auth gate on purpose. The splash screen sits above
     the router, so a logged-out visit to /sandbox never reached a
     route at all — and needing an account to look at a bench you are
     building is friction with no upside. Dev only either way. */
  if (Sandbox && window.location.hash.startsWith("#/sandbox")) {
    /* Wears the app's own .page class. Without it the bench renders
       on white in a serif fallback, because that class is where the
       background, the type and the colour actually live — and an
       experiment judged against the wrong background tells you
       nothing useful. */
    return (
      <div className="page">
        <Suspense fallback={null}>
          <Sandbox />
        </Suspense>
      </div>
    );
  }

  return (
    <CurrentUserContext.Provider value={currentUser}>
      <DraftWorkoutProvider>
        <div className="page">
        {isAuthChecking ? null : !isLoggedIn ? (
          <Splash
            onLogin={handleLogin}
            onRegisterClick={handleOpenRegister}
            authError={authError}
          />
        ) : isSurveyOpen ? (
          <Survey
            existingNames={existingHabitNames}
            onFinish={handleSurveyFinish}
            onSkip={() => setIsSurveyOpen(false)}
          />
        ) : justRegistered ? (
          <Welcome user={currentUser} onContinue={handleFinishWelcome} />
        ) : (
          <>
            <Header
              isLoggedIn={isLoggedIn}
              onLoginClick={handleOpenLogin}
              onRegisterClick={handleOpenRegister}
              onLogout={handleLogout}
              onProfileClick={() => setActiveModal("profile")}
              isAdmin={Boolean(currentUser.isAdmin)}
              unreadMessages={unreadMessages}
            />

            <Routes>
              <Route path="/" element={<Dashboard isLoggedIn={isLoggedIn} />} />

              {/* Rendered only for the admin. The server refuses the
                  data to anyone else regardless, so this decides what
                  is offered, not what is protected. */}
              {currentUser.isAdmin && (
                <Route path="/admin" element={<Admin currentUser={currentUser} />} />
              )}
              <Route path="/workout" element={<WorkoutSection />}>
                <Route
                  index
                  element={
                    <Browse
                      isLoggedIn={isLoggedIn}
                      workoutBeingEdited={workoutBeingEdited}
                      setWorkoutBeingEdited={setWorkoutBeingEdited}
                    />
                  }
                />
                <Route
                  path="browse"
                  element={
                    <Browse
                      isLoggedIn={isLoggedIn}
                      workoutBeingEdited={workoutBeingEdited}
                      setWorkoutBeingEdited={setWorkoutBeingEdited}
                    />
                  }
                />
                <Route
                  path="workouts"
                  element={
                    <ProtectedRoute
                      isLoggedIn={isLoggedIn}
                      isAuthChecking={isAuthChecking}
                    >
                      <Workouts setWorkoutBeingEdited={setWorkoutBeingEdited} />
                    </ProtectedRoute>
                  }
                />
                {/* The old path, kept so a bookmark or a link from
                    before the rename still lands somewhere. */}
                <Route
                  path="saved"
                  element={<Navigate to="/workout/workouts" replace />}
                />
              </Route>

              <Route path="/wellness" element={<WellnessSection />}>
                <Route index element={<WellnessBrowse />} />
              </Route>

              <Route
                path="/check-in"
                element={
                  <ProtectedRoute
                    isLoggedIn={isLoggedIn}
                    isAuthChecking={isAuthChecking}
                  >
                    <CheckIn />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <ProtectedRoute
                    isLoggedIn={isLoggedIn}
                    isAuthChecking={isAuthChecking}
                  >
                    <Messages onRead={() => setUnreadMessages(0)} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/habits"
                element={
                  <ProtectedRoute
                    isLoggedIn={isLoggedIn}
                    isAuthChecking={isAuthChecking}
                  >
                    <Habits onBuildHabits={openSurvey} />
                  </ProtectedRoute>
                }
              />
            </Routes>

            <BottomNav />
          </>
        )}

        <RegisterModal
          isOpen={activeModal === "register"}
          onClose={() => {
            handleCloseModal();
            setRegisterError("");
          }}
          onRegister={handleRegister}
          onSwitchToLogin={handleOpenLogin}
          registerError={registerError}
        />
        {activeModal === "profile" && (
          <ProfileModal
            user={currentUser}
            onClose={handleCloseModal}
            onDelete={handleDeleteAccount}
            onBuildHabits={openSurvey}
          />
        )}
        <LoginModal
          isOpen={activeModal === "login"}
          onClose={() => {
            handleCloseModal();
            setAuthError("");
          }}
          onLogin={handleLogin}
          onSwitchToRegister={handleOpenRegister}
          authError={authError}
        />
        </div>
      </DraftWorkoutProvider>
    </CurrentUserContext.Provider>
  );
}

export default App;
