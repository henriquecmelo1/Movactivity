// AppContext is deprecated.
// The application now uses service modules (createPeopleService, createActivitiesService, createRecordsService)
// and components should fetch their own data. This file remains only for backward compatibility but
// its usage is discouraged and will be removed in a future release.

export function useApp() {
  throw new Error('AppContext is deprecated. Use the services directly (createPeopleService, createActivitiesService, createRecordsService)');
}
