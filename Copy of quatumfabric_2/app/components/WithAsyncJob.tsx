import React, { useState, useEffect, ReactNode } from "react";
import { useJobStatusQuery } from "../../generated/dashboard/graphqlSchema";

interface WithBackgroundJobStatusProps {
  jobKey: string;
  children: (props: {
    loading: boolean;
    progress: number | undefined;
    message: string;
    onStartJob: () => void;
  }) => ReactNode;
}

const ONE_MINUTE = 60 * 1000;
const FIVE_MINUTES = 5 * 60 * 1000;

export default function WithBackgroundJobStatus({
  jobKey,
  children,
}: WithBackgroundJobStatusProps) {
  // start with a 2 second polling interval
  // Should we do an exponential backoff? Maybe after a minute?
  const startingPollInterval = 2 * 1000;
  const [pollInterval, setPollInterval] = useState(startingPollInterval);
  const [totalPollingTime, setTotalPollingTime] = useState(0); // Total time spent polling
  const [localLoading, setLocalLoading] = useState(false);

  const { data, loading, startPolling, stopPolling } = useJobStatusQuery({
    variables: {
      jobStatusKey: jobKey,
    },
  });

  // if job status is not present, set localloading to false
  useEffect(() => {
    if (!data?.jobStatus) {
      setLocalLoading(false);
    }
  }, [data]);

  useEffect(() => {
    // Only call startPolling on first render or when the pollInterval changes
    startPolling(pollInterval);

    const intervalId = setInterval(() => {
      setTotalPollingTime((prevTime) => prevTime + pollInterval);
      // Check if we have been polling for more than a minute
      if (
        totalPollingTime >= ONE_MINUTE &&
        pollInterval === startingPollInterval
      ) {
        stopPolling(); // Stop the old polling
        setPollInterval(10 * 1000); // Set the interval to every 10s
      }
    }, pollInterval);

    return () => {
      stopPolling(); // Stop polling when unmounting or changing the interval
      clearInterval(intervalId);
    };
  }, [
    pollInterval,
    startPolling,
    stopPolling,
    totalPollingTime,
    startingPollInterval,
  ]);

  useEffect(() => {
    if (totalPollingTime > FIVE_MINUTES) {
      stopPolling(); // Stop polling after 5 minutes
    }
  }, [totalPollingTime, stopPolling]);

  const onStartJob = () => {
    // stop the old poll and restart at the initial cadence
    stopPolling();
    setLocalLoading(true);
    setTotalPollingTime(0);
    setPollInterval(startingPollInterval);
  };

  const progress = data?.jobStatus?.progress || undefined;
  const message = data?.jobStatus?.message || "";

  return (
    <>
      {children({
        loading: localLoading || loading || Boolean(progress),
        progress,
        message,
        onStartJob,
      })}
    </>
  );
}
