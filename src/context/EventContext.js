import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const EventContext = createContext(null);

const formatEventDate = (isoDate) => {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;

  const date = new Date(year, month - 1, day);
  const formatted = date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};

const formatTimeShort = (isoDateTime) => {
  if (!isoDateTime) return '';
  const timePart = isoDateTime.split('T')[1];
  if (!timePart) return '';
  const [hour, minute] = timePart.split(':');
  return minute === '00' ? `${hour}h` : `${hour}h${minute}`;
};

export function EventProvider({ children }) {
  const [activeEvent, setActiveEvent] = useState(null);
  const [eventProgress, setEventProgress] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);

  const refreshEvent = useCallback(async () => {
    try {
      const event = await api.getActiveEvent();
      setActiveEvent(event);

      if (event?.id) {
        const progress = await api.getEventProgress(event.id);
        setEventProgress(progress);
      }
    } catch {
      // Mantém último estado conhecido se o servidor estiver offline
    } finally {
      setLoadingEvent(false);
    }
  }, []);

  useEffect(() => {
    refreshEvent();
  }, [refreshEvent]);

  const eventId = activeEvent?.id ?? 1;
  const formattedDate = formatEventDate(activeEvent?.eventDate);
  const pickupStartStr = formatTimeShort(activeEvent?.pickupStart);
  const pickupEndStr = formatTimeShort(activeEvent?.pickupEnd);
  const pickupWindow =
    pickupStartStr && pickupEndStr ? `${pickupStartStr} às ${pickupEndStr}` : '';

  const locationRaw = activeEvent?.location || '';
  const locationParts = locationRaw.split(/\s*[•-]\s*/).filter(Boolean);
  const locationTitle = locationParts[0] || locationRaw;
  const locationAddress = locationParts.slice(1).join(' • ');

  const supportWhatsapp = activeEvent?.supportWhatsapp || '';
  const suggestedDonation = Number(activeEvent?.suggestedDonationAmount ?? 5);

  return (
    <EventContext.Provider
      value={{
        activeEvent,
        eventId,
        eventProgress,
        formattedDate,
        loadingEvent,
        locationAddress,
        locationRaw,
        locationTitle,
        pickupWindow,
        refreshEvent,
        suggestedDonation,
        supportWhatsapp,
      }}
    >
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) {
    throw new Error('useEvent deve ser usado dentro de EventProvider');
  }
  return ctx;
}