import {useMemo} from "react";
import {Select} from "antd";
import {useQuery} from "@tanstack/react-query";
import {getAllManagers} from "../../hooks/employee/useEmployee";

const PropertyManagerSelect = ({
  propertyId,
  kitchenId,
  enabled = true,
  placeholder = "Select manager",
  value,
  onChange,
  disabled = false,
  ...rest
}) => {
  const normalizedPropertyId =
    propertyId && propertyId !== "all" ? propertyId : null;
  const normalizedKitchenId =
    kitchenId && kitchenId !== "all" ? kitchenId : null;
  const hasScope = Boolean(normalizedPropertyId || normalizedKitchenId);

  const {data: managersData = [], isLoading} = useQuery({
    queryKey: [
      "managers",
      normalizedPropertyId || "none",
      normalizedKitchenId || "none",
      "Active",
    ],
    queryFn: () =>
      getAllManagers({
        ...(normalizedPropertyId ? {propertyId: normalizedPropertyId} : {}),
        ...(!normalizedPropertyId && normalizedKitchenId
          ? {kitchenId: normalizedKitchenId}
          : {}),
        status: "Active",
      }),
    enabled: Boolean(enabled && hasScope),
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const options = useMemo(() => {
    const activeManagers = (managersData || []).filter(
      (manager) => !manager.deleted && manager.status !== "Inactive",
    );
    return activeManagers.map((manager) => ({
      key: manager._id,
      value: manager.name,
      label: manager.jobTitle
        ? `${manager.name} (${manager.jobTitle})`
        : manager.name,
    }));
  }, [managersData]);

  return (
    <Select
      showSearch
      allowClear
      value={value || undefined}
      onChange={(val) => onChange?.(val)}
      loading={isLoading}
      disabled={disabled}
      optionFilterProp="label"
      placeholder={
        isLoading
          ? "Loading managers..."
          : !hasScope
            ? "Select property first"
            : placeholder
      }
      notFoundContent={
        isLoading
          ? "Loading managers..."
          : !hasScope
            ? "Select a property first"
            : "No managers associated with this property"
      }
      options={options}
      {...rest}
    />
  );
};

export default PropertyManagerSelect;
