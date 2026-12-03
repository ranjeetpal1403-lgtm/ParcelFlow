import {
  useEffect,
  useState,
} from "react";

import {
  addressService,
} from "../services/addressService";

import {
  getApiError,
} from "../services/api";

export default function useAddressBook() {
  const [state, setState] = useState({
    addresses: [],
    loading: true,
    error: "",
  });

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadAddresses() {
      try {
        const addresses =
          await addressService.getAll(
            controller.signal
          );

        if (controller.signal.aborted) {
          return;
        }

        if (!Array.isArray(addresses)) {
          throw new Error(
            "Unexpected address API response."
          );
        }

        setState({
          addresses,
          loading: false,
          error: "",
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setState((previous) => ({
          ...previous,
          loading: false,
          error: getApiError(error),
        }));
      }
    }

    loadAddresses();

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  function refresh() {
    setState((previous) => ({
      ...previous,
      loading: true,
      error: "",
    }));

    setRefreshKey(
      (value) => value + 1
    );
  }

  async function createAddress(payload) {
    const result =
      await addressService.create(payload);

    refresh();

    return result;
  }

  async function updateAddress(id, payload) {
    const result =
      await addressService.update(
        id,
        payload
      );

    refresh();

    return result;
  }

  async function deleteAddress(id) {
    const result =
      await addressService.remove(id);

    refresh();

    return result;
  }

  return {
    ...state,
    refresh,
    createAddress,
    updateAddress,
    deleteAddress,
  };
}